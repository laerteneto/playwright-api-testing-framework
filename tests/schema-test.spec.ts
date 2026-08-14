import { test } from '../utils/fixtures';
import { expect } from '../utils/custom-expect';
import { createArticleBody } from '../test-data/articles/article-body';
import { RequestHandler } from '../utils/request-handler';

type ArticleResponse = {
  article: {
    slug: string;
  };
};

type CommentResponse = {
  comment: {
    id: number;
  };
};

type UserResponse = {
  user: {
    username: string;
  };
};

const validateErrorSchema = async (responsePromise: Promise<unknown>, schemaName: string) => {
  const response = await responsePromise;
  await expect(response).shouldMatchSchema('errors', schemaName);
};

const withArticle = async (
  api: RequestHandler,
  titlePrefix: string,
  run: (context: { slug: string; articleResponse: ArticleResponse }) => Promise<void>,
) => {
  const title = `${titlePrefix} ${Date.now()}`;
  let slug: string | undefined;

  try {
    const articleResponse = await api
      .path('/articles')
      .body(createArticleBody(title))
      .postRequest<ArticleResponse>(201);
    slug = articleResponse.article.slug;
    await run({ slug, articleResponse });
  } finally {
    if (slug) {
      await api.path(`/articles/${slug}`).deleteRequest(204);
    }
  }
};

const withArticleAndComment = async (
  api: RequestHandler,
  titlePrefix: string,
  commentPrefix: string,
  run: (context: { slug: string; commentId: number }) => Promise<void>,
) => {
  await withArticle(api, titlePrefix, async ({ slug }) => {
    let commentId: number | undefined;

    try {
      const createCommentResponse = await api
        .path(`/articles/${slug}/comments`)
        .body({ comment: { body: `${commentPrefix} ${Date.now()}` } })
        .postRequest<CommentResponse>(200);

      commentId = createCommentResponse.comment.id;
      await run({ slug, commentId: createCommentResponse.comment.id });
    } finally {
      if (commentId) {
        try {
          await api.path(`/articles/${slug}/comments/${commentId}`).deleteRequest(200);
        } catch {
          // Comment may already be deleted by test flow.
        }
      }
    }
  });
};

test.describe('Articles Schema Validation', () => {
  test('POST /articles response matches schema', async ({ api }) => {
    await withArticle(api, 'Schema Test', async ({ articleResponse }) => {
      await expect(articleResponse).shouldMatchSchema('articles', 'POST_articles');
    });
  });

  test('GET /articles response matches schema', async ({ api }) => {
    const response = await api.path('/articles').params({ limit: 10, offset: 0 }).getRequest(200);
    await expect(response).shouldMatchSchema('articles', 'GET_articles');
  });

  test('GET /user response matches schema', async ({ api }) => {
    const response = await api.path('/user').getRequest(200);
    await expect(response).shouldMatchSchema('users', 'GET_user');
  });

  test('GET /profiles/:username response matches schema', async ({ api }) => {
    const userResponse = await api.path('/user').getRequest<UserResponse>(200);
    const username = userResponse.user.username;

    const profileResponse = await api.path(`/profiles/${username}`).getRequest(200);
    await expect(profileResponse).shouldMatchSchema('profiles', 'GET_profile');
  });

  test('GET /tags response matches schema', async ({ api }) => {
    const response = await api.path('/tags').getRequest(200);
    await expect(response).shouldMatchSchema('tags', 'GET_tags');
  });

  test('POST /articles/:slug/comments response matches schema', async ({ api }) => {
    await withArticle(api, 'Schema Comment Create', async ({ slug }) => {
      const response = await api
        .path(`/articles/${slug}/comments`)
        .body({ comment: { body: `Schema comment ${Date.now()}` } })
        .postRequest<CommentResponse>(200);
      await expect(response).shouldMatchSchema('comments', 'POST_comment');

      const commentId = response.comment.id;
      await api.path(`/articles/${slug}/comments/${commentId}`).deleteRequest(200);
    });
  });

  test('GET /articles/:slug/comments response matches schema', async ({ api }) => {
    await withArticleAndComment(
      api,
      'Schema Comment List',
      'Schema list comment',
      async ({ slug }) => {
        const response = await api.path(`/articles/${slug}/comments`).getRequest(200);
        await expect(response).shouldMatchSchema('comments', 'GET_comments');
      },
    );
  });

  test('DELETE /articles/:slug/comments/:id response matches schema', async ({ api }) => {
    await withArticleAndComment(
      api,
      'Schema Comment Delete',
      'Schema delete comment',
      async ({ slug, commentId }) => {
        const response = await api
          .path(`/articles/${slug}/comments/${commentId}`)
          .deleteRequest(200);
        await expect(response).shouldMatchSchema('comments', 'DELETE_comment');
      },
    );
  });

  test('POST /articles/:slug/favorite response matches schema', async ({ api }) => {
    await withArticle(api, 'Schema Favorite Add', async ({ slug }) => {
      const response = await api.path(`/articles/${slug}/favorite`).postRequest(200);
      await expect(response).shouldMatchSchema('favorites', 'POST_favorite');
    });
  });

  test('DELETE /articles/:slug/favorite response matches schema', async ({ api }) => {
    await withArticle(api, 'Schema Favorite Remove', async ({ slug }) => {
      await api.path(`/articles/${slug}/favorite`).postRequest(200);

      const response = await api.path(`/articles/${slug}/favorite`).deleteRequest(200);
      await expect(response).shouldMatchSchema('favorites', 'DELETE_favorite');
    });
  });

  test('GET /articles/feed response matches schema', async ({ api }) => {
    const response = await api
      .path('/articles/feed')
      .params({ limit: 10, offset: 0 })
      .getRequest(200);
    await expect(response).shouldMatchSchema('feed', 'GET_feed');
  });

  test('GET /user without auth returns 401 schema', async ({ api }) => {
    await validateErrorSchema(api.clearAuth().path('/user').getRequest(401), 'GET_user_401');
  });

  test('POST /articles with invalid body returns 422 schema', async ({ api }) => {
    await validateErrorSchema(
      api
        .path('/articles')
        .body({ article: { description: 'missing title', body: 'missing title' } })
        .postRequest(422),
      'POST_articles_422',
    );
  });

  test('POST /users/login with invalid credentials returns 403 schema', async ({ api }) => {
    await validateErrorSchema(
      api
        .clearAuth()
        .path('/users/login')
        .body({ user: { email: 'templateapiuser@xyz.com', password: 'WrongPassword123' } })
        .postRequest(403),
      'POST_users_login_403',
    );
  });

  test('GET /articles/:slug for non-existent article returns 404 schema', async ({ api }) => {
    await validateErrorSchema(
      api.path(`/articles/does-not-exist-${Date.now()}`).getRequest(404),
      'GET_article_by_slug_404',
    );
  });
});
