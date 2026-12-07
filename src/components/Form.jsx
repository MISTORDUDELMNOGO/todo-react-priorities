import { useState } from "react";

function Form(props) {
  const [name, setName] = useState('');
  // 1. Добавляем состояние для приоритета
  const [priority, setPriority] = useState('normal');

  function handleSubmit(event) {
    event.preventDefault();
    // 2. Передаем приоритет вместе с названием задачи
    props.addTask(name, priority);
    setName("");
    setPriority("normal"); // Сбрасываем на "Обычный" после добавления
  }

  function handleChange(event) {
    setName(event.target.value);
  }

  // 3. Обработчик для выпадающего списка
  function handlePriorityChange(event) {
    setPriority(event.target.value);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="label-wrapper">
        <label htmlFor="new-todo-input" className="label__lg">
          What needs to be done?
        </label>
      </h2>

      <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
        <input
          type="text"
          id="new-todo-input"
          className="input input__lg"
          name="text"
          autoComplete="off"
          value={name}
          onChange={handleChange}
        />

        {/* 4. Вставляем select для выбора приоритета */}
        <select
          value={priority}
          onChange={handlePriorityChange}
          className="input" // используем их класс для красоты
          style={{ padding: "10px", fontSize: "16px" }}
        >
          <option value="low">Низкий</option>
          <option value="normal">Обычный</option>
          <option value="high">Высокий</option>
        </select>
      </div>

      <button type="submit" className="btn btn__primary btn__lg">
        Add
      </button>
    </form>
  );
}

export default Form;
