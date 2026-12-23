const API_URL = "https://jsonplaceholder.typicode.com";

// Get all posts
export async function getPosts() {
    const response = await fetch(`${API_URL}/posts`);

    if (!response.ok) {
        throw new Error("Failed to fetch posts");
    }

    return await response.json();
}

// Get all users
export async function getUsers() {
    const response = await fetch(`${API_URL}/users`);

    if (!response.ok) {
        throw new Error("Failed to fetch users");
    }

    return await response.json();
}

// Get all todos
export async function getTodos() {
    const response = await fetch(`${API_URL}/todos`);

    if (!response.ok) {
        throw new Error("Failed to fetch todos");
    }

    return await response.json();
}