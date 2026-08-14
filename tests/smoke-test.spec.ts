import { test } from '../utils/fixtures';
import { expect } from '../utils/custom-expect';
import { createArticleBody } from '../test-data/articles/article-body';

type ArticleResponse = {
  article: {
    slug: string;
    title: string;
    favoritesCount: number;
    favorited: boolean;
  };
};

type ArticlesListResponse = {
  articles: Array<{ slug: string }>;
  articlesCount: number;
};

type CurrentUserResponse = {
  user: {
    username: string;
  };
};

type ProfileResponse = {
  profile: {
    username: string;
  };
};

type TagsResponse = {
  tags: string[];
};

type CommentResponse = {
  comment: {
    id: number;
    body: string;
  };
};

type CommentsListResponse = {
  comments: Array<{ id: number }>;
};

type FeedResponse = {
  articles: unknown[];
  articlesCount: number;
};

test.describe('Smoke API Coverage', () => {
  test('POST /articles creates article', async ({ api }) => {
    const title = `Create Article ${Date.now()}`;
    let slug: string | undefined;

    try {
      const createArticleResponse = await api
        .path('/articles')
        .body(createArticleBody(title))
        .postRequest<ArticleResponse>(201);

      await expect(createArticleResponse).shouldMatchSchema('articles', 'POST_articles');
      expect(createArticleResponse.article.title).shouldEqual(title);
      slug = createArticleResponse.article.slug;
    } finally {
      if (slug) {
        await api.path(`/articles/${slug}`).deleteRequest(204);
      }
    }
  });

  test('GET /articles returns created article in recent list', async ({ api }) => {
    const title = `List Article ${Date.now()}`;
    let slug: string | undefined;

    try {
      const createArticleResponse = await api
        .path('/articles')
        .body(createArticleBody(title))
        .postRequest<ArticleResponse>(201);

      slug = createArticleResponse.article.slug;

      const articlesResponse = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest<ArticlesListResponse>(200);

      await expect(articlesResponse).shouldMatchSchema('articles', 'GET_articles');
      const createdArticle = articlesResponse.articles.find(
        (article: { slug: string }) => article.slug === slug,
      );
      expect(Boolean(createdArticle)).shouldEqual(true);
    } finally {
      if (slug) {
        await api.path(`/articles/${slug}`).deleteRequest(204);
      }
    }
  });

  test('DELETE /articles/:slug removes article', async ({ api }) => {
    const title = `Delete Article ${Date.now()}`;
    const createArticleResponse = await api
      .path('/articles')
      .body(createArticleBody(title))
      .postRequest<ArticleResponse>(201);
    const slug = createArticleResponse.article.slug;

    await api.path(`/articles/${slug}`).deleteRequest(204);

    const articlesResponse = await api
      .path('/articles')
      .params({ limit: 10, offset: 0 })
      .getRequest<ArticlesListResponse>(200);
    const deletedArticle = articlesResponse.articles.find(
      (article: { slug: string }) => article.slug === slug,
    );
    expect(Boolean(deletedArticle)).shouldEqual(false);
  });

  test('GET /user returns authenticated user', async ({ api }) => {
    const currentUserResponse = await api.path('/user').getRequest<CurrentUserResponse>(200);

    expect(typeof currentUserResponse.user.username).shouldEqual('string');
  });

  test('GET /profiles/:username returns matching profile', async ({ api }) => {
    const currentUserResponse = await api.path('/user').getRequest<CurrentUserResponse>(200);
    const username = currentUserResponse.user.username;

    const profileResponse = await api
      .path(`/profiles/${username}`)
      .getRequest<ProfileResponse>(200);

    expect(profileResponse.profile.username).shouldEqual(username);
  });

  test('GET /articles with author filter returns list response', async ({ api }) => {
    const currentUserResponse = await api.path('/user').getRequest<CurrentUserResponse>(200);
    const username = currentUserResponse.user.username;

    const authorArticlesResponse = await api
      .path('/articles')
      .params({ author: username, limit: 5, offset: 0 })
      .getRequest<ArticlesListResponse>(200);

    expect(Array.isArray(authorArticlesResponse.articles)).shouldEqual(true);
    expect(typeof authorArticlesResponse.articlesCount).shouldEqual('number');
  });

  test('GET /tags returns tags array', async ({ api }) => {
    const tagsResponse = await api.path('/tags').getRequest<TagsResponse>(200);

    expect(Array.isArray(tagsResponse.tags)).shouldEqual(true);
  });

  test('POST and DELETE /articles/:slug/favorite toggles favorite state', async ({ api }) => {
    const title = `Favorite Flow ${Date.now()}`;
    let slug: string | undefined;

    try {
      const createdArticleResponse = await api
        .path('/articles')
        .body(createArticleBody(title))
        .postRequest<ArticleResponse>(201);

      slug = createdArticleResponse.article.slug;
      const initialFavoritesCount = createdArticleResponse.article.favoritesCount;

      const favoriteResponse = await api
        .path(`/articles/${slug}/favorite`)
        .postRequest<ArticleResponse>(200);

      expect(favoriteResponse.article.favorited).shouldEqual(true);
      expect(favoriteResponse.article.favoritesCount).shouldEqual(initialFavoritesCount + 1);

      const unFavoriteResponse = await api
        .path(`/articles/${slug}/favorite`)
        .deleteRequest<ArticleResponse>(200);

      expect(unFavoriteResponse.article.favorited).shouldEqual(false);
    } finally {
      if (slug) {
        await api.path(`/articles/${slug}`).deleteRequest(204);
      }
    }
  });

  test('POST, GET and DELETE /articles/:slug/comments manages comment lifecycle', async ({
    api,
  }) => {
    const title = `Comment Flow ${Date.now()}`;
    let slug: string | undefined;
    let commentId: number | undefined;

    try {
      const createdArticleResponse = await api
        .path('/articles')
        .body(createArticleBody(title))
        .postRequest<ArticleResponse>(201);

      slug = createdArticleResponse.article.slug;
      const commentBody = `Automated comment ${Date.now()}`;

      const createCommentResponse = await api
        .path(`/articles/${slug}/comments`)
        .body({ comment: { body: commentBody } })
        .postRequest<CommentResponse>(200);

      expect(createCommentResponse.comment.body).shouldEqual(commentBody);
      commentId = createCommentResponse.comment.id;

      const listCommentsResponse = await api
        .path(`/articles/${slug}/comments`)
        .getRequest<CommentsListResponse>(200);

      const createdComment = listCommentsResponse.comments.find(
        (comment: { id: number }) => comment.id === commentId,
      );
      expect(Boolean(createdComment)).shouldEqual(true);

      await api.path(`/articles/${slug}/comments/${commentId}`).deleteRequest(200);
      commentId = undefined;

      const listCommentsAfterDeletionResponse = await api
        .path(`/articles/${slug}/comments`)
        .getRequest<CommentsListResponse>(200);

      const deletedComment = listCommentsAfterDeletionResponse.comments.find(
        (comment: { id: number }) => comment.id === commentId,
      );
      expect(Boolean(deletedComment)).shouldEqual(false);
    } finally {
      if (commentId && slug) {
        await api.path(`/articles/${slug}/comments/${commentId}`).deleteRequest(200);
      }
      if (slug) {
        await api.path(`/articles/${slug}`).deleteRequest(204);
      }
    }
  });

  test('GET /articles/feed returns personalized feed response', async ({ api }) => {
    const feedResponse = await api
      .path('/articles/feed')
      .params({ limit: 10, offset: 0 })
      .getRequest<FeedResponse>(200);

    expect(Array.isArray(feedResponse.articles)).shouldEqual(true);
    expect(typeof feedResponse.articlesCount).shouldEqual('number');
  });
});
