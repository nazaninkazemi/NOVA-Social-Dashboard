export function renderTodos(
    todos,
    containerId = "todos-container",
    limit = 8
) {
    const todosContainer = document.getElementById(containerId);

    if (!todosContainer) return;

    todosContainer.innerHTML = "";

    if (!todos || todos.length === 0) {
        todosContainer.innerHTML =
            '<p class="empty-message">No tasks found.</p>';
        return;
    }

    todos.slice(0, limit).forEach(todo => {
        const todoItem = document.createElement("div");

        todoItem.className = todo.completed
            ? "todo-item completed"
            : "todo-item";

        const checkboxId = `${containerId}-todo-${todo.id}`;

        todoItem.innerHTML = `
            <input
                type="checkbox"
                id="${checkboxId}"
                ${todo.completed ? "checked" : ""}
            >

            <label for="${checkboxId}">
                ${todo.title}
            </label>
        `;

        const checkbox = todoItem.querySelector("input");

        checkbox.addEventListener("change", () => {
            todo.completed = checkbox.checked;

            todoItem.classList.toggle(
                "completed",
                todo.completed
            );

            document.dispatchEvent(
                new CustomEvent("todoUpdated")
            );
        });

        todosContainer.appendChild(todoItem);
    });
}