import { test, expect } from "@playwright/test";

test("Валідація отримання списку ресурсів (GET-запит)", async ({ request }) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts",
  );

  expect(response).toBeOK();

  const body = await response.json();

  expect(Array.isArray(body)).toBeTruthy();
  expect(body.length).toBeGreaterThan(0);
});

test("Створення ресурсу з повною перевіркою полів (POST-запит)", async ({
  request,
}) => {
  const newPost = {
    title: "Новий пост для перевірки",
    body: "Текст нового поста",
    userId: 5,
  };

  const response = await request.post(
    "https://jsonplaceholder.typicode.com/posts",
    {
      data: newPost,
      headers: {
        "Content-type": "application/json; charset=UTF-8",
      },
    },
  );

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body).toMatchObject({
    title: newPost.title,
    body: newPost.body,
    userId: newPost.userId,
  });

  expect(body).toHaveProperty("id");
});

test('Негативний тест: обробка помилки "Ресурс не знайдено" (GET-запит)', async ({
  request,
}) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts/9999",
  );

  expect(response.status()).toBe(404);
  expect(response.ok()).toBeFalsy();
});

test("Видалення ресурсу та перевірка ідемпотентності (DELETE-запит)", async ({
  request,
}) => {
  const response = await request.delete(
    "https://jsonplaceholder.typicode.com/posts/1",
  );

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body).toEqual({});

  const secondResponse = await request.delete(
    "https://jsonplaceholder.typicode.com/posts/1",
  );
  expect(secondResponse.status()).toBe(200);

  const secondBody = await secondResponse.json();
  expect(secondBody).toEqual({});
});
