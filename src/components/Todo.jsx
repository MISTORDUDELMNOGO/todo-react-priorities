import { useEffect, useRef, useState } from "react";

function usePrevious(value) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
}

function Todo(props) {
  const [isEditing, setEditing] = useState(false);
  const [newName, setNewName] = useState("");
  // ДОБАВЛЕНО: состояние для редактирования приоритета
  const [newPriority, setNewPriority] = useState(props.priority || "normal");

  const editFieldRef = useRef(null);
  const editButtonRef = useRef(null);

  const wasEditing = usePrevious(isEditing);

  function handleChange(event) {
    setNewName(event.target.value);
  }

  function handlePriorityChange(event) {
    setNewPriority(event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    // Если новое имя не введено, оставляем старое название задачи
    const finalName = newName.trim() ? newName : props.name;
    props.editTask(props.id, finalName, newPriority);
    setNewName("");
    setEditing(false);
  }

  function handleCancel() {
    setNewName("");
    setNewPriority(props.priority || "normal");
    setEditing(false);
  }

  const editingTemplate = (
    <form className="stack-small" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="todo-label" htmlFor={props.id}>
          New name for {props.name}
        </label>
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            id={props.id}
            className="todo-text"
            type="text"
            value={newName}
            onChange={handleChange}
            ref={editFieldRef}
          />
          {/* ДОБАВЛЕНО: выбор приоритета при редактировании */}
          <select
            value={newPriority}
            onChange={handlePriorityChange}
            className="todo-text"
            style={{ width: "auto" }}
          >
            <option value="low">Низкий</option>
            <option value="normal">Обычный</option>
            <option value="high">Высокий</option>
          </select>
        </div>
      </div>
      <div className="btn-group">
        <button
          type="button"
          className="btn todo-cancel"
          onClick={handleCancel}>
          Cancel
          <span className="visually-hidden">renaming {props.name}</span>
        </button>
        <button type="submit" className="btn btn__primary todo-edit">
          Save
          <span className="visually-hidden">new name for {props.name}</span>
        </button>
      </div>
    </form>
  );

  const viewTemplate = (
    <div className="stack-small">
      <div className="c-cb">
        <input
          id={props.id}
          type="checkbox"
          defaultChecked={props.completed}
          onChange={() => props.toggleTaskCompleted(props.id)}
        />
        <label className="todo-label" htmlFor={props.id}>
          {props.name}
          {/* Отображаем приоритет рядом с названием задачи */}
          {props.priority && (
            <span
              style={{
                marginLeft: "10px",
                fontSize: "12px",
                padding: "2px 6px",
                borderRadius: "4px",
                backgroundColor: props.priority === "high" ? "#ffcccc" : props.priority === "low" ? "#ccffcc" : "#eeeeee",
                color: "#333"
              }}
            >
              {props.priority === "high" ? "Высокий" : props.priority === "low" ? "Низкий" : "Обычный"}
            </span>
          )}
        </label>
      </div>
      <div className="btn-group">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setNewPriority(props.priority || "normal");
            setEditing(true);
          }}
          ref={editButtonRef}>
          Edit <span className="visually-hidden">{props.name}</span>
        </button>
        <button
          type="button"
          className="btn btn__danger"
          onClick={() => props.deleteTask(props.id)}>
          Delete <span className="visually-hidden">{props.name}</span>
        </button>
      </div>
    </div>
  );

  useEffect(() => {
    if (!wasEditing && isEditing) {
      editFieldRef.current.focus();
    } else if (wasEditing && !isEditing) {
      editButtonRef.current.focus();
    }
  }, [wasEditing, isEditing]);

  return <li className="todo">{isEditing ? editingTemplate : viewTemplate}</li>;
}

export default Todo;
