export const createArticleBody = (title: string) => ({
  article: {
    title,
    description: 'Hello World',
    body: 'HELLO',
    tagList: [],
  },
});
