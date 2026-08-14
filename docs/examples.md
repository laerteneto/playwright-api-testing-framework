# Examples

## Create and Cleanup an Article

```ts
test('POST /articles creates article', async ({ api }) => {
  const title = `Create Article ${Date.now()}`;
  let slug: string | undefined;

  try {
    const createArticleResponse = await api
      .path('/articles')
      .body(createArticleBody(title))
      .postRequest(201);

    await expect(createArticleResponse).shouldMatchSchema('articles', 'POST_articles');
    expect(createArticleResponse.article.title).shouldEqual(title);
    slug = createArticleResponse.article.slug;
  } finally {
    if (slug) {
      await api.path(`/articles/${slug}`).deleteRequest(204);
    }
  }
});
```

## List and Validate Presence

```ts
const listResponse = await api
  .path('/articles')
  .params({ limit: 10, offset: 0 })
  .getRequest(200);

await expect(listResponse).shouldMatchSchema('articles', 'GET_articles');
```

## Favorite Toggle

```ts
const favoriteResponse = await api.path(`/articles/${slug}/favorite`).postRequest(200);
expect(favoriteResponse.article.favorited).shouldEqual(true);

const unfavoriteResponse = await api.path(`/articles/${slug}/favorite`).deleteRequest(200);
expect(unfavoriteResponse.article.favorited).shouldEqual(false);
```

## Comment Lifecycle

```ts
const createCommentResponse = await api
  .path(`/articles/${slug}/comments`)
  .body({ comment: { body: `Automated comment ${Date.now()}` } })
  .postRequest(200);

const commentId = createCommentResponse.comment.id;
await api.path(`/articles/${slug}/comments/${commentId}`).deleteRequest(200);
```
