import { useState, useRef, useEffect, useMemo } from "react"; // Добавили useMemo
import Form from "./components/Form";
import FilterButton from "./components/FilterButton";
import Todo from "./components/Todo";
import { nanoid } from "nanoid";
import { sortByPriority } from "./utils/sortTasks"; // Импорт нашей функции
import { SortToggle } from "./components/SortToggle"; // Импорт нашего переключателя

function usePrevious(value) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
}

const FILTER_MAP = {
  All: () => true,
  Active: (task) => !task.completed,
  Completed: (task) => task.completed,
};

const FILTER_NAMES = Object.keys(FILTER_MAP);

function App(props) {
  const [tasks, setTasks] = useState(props.tasks || []); // Защита от undefined
  const [filter, setFilter] = useState("All");

  // НОВОЕ: состояние для переключателя сортировки
  const [sortEnabled, setSortEnabled] = useState(
    () => localStorage.getItem("todo_sort_enabled") === "true"
  );

  // НОВОЕ: сохраняем настройку сортировки в localStorage
  useEffect(() => {
    localStorage.setItem("todo_sort_enabled", String(sortEnabled));
  }, [sortEnabled]);

  function toggleTaskCompleted(id) {
    const updatedTasks = tasks.map((task) => {
      if (id === task.id) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });
    setTasks(updatedTasks);
  }

  function deleteTask(id) {
    const remainingTasks = tasks.filter((task) => id !== task.id);
    setTasks(remainingTasks);
  }

  function editTask(id, newName) {
    const editedTaskList = tasks.map((task) => {
      if (id === task.id) {
        return { ...task, name: newName };
      }
      return task;
    });
    setTasks(editedTaskList);
  }

  // НОВОЕ: обновляем функцию добавления задачи (принимает приоритет)
  function addTask(name, priority) {
    const newTask = {
      id: "todo-" + nanoid(),
      name: name,
      completed: false,
      priority: priority,      // Добавили приоритет
      createdAt: Date.now()    // Добавили время для стабильной сортировки
    };
    setTasks([...tasks, newTask]);
  }

  // НОВОЕ: выносим фильтрацию и сортировку в useMemo (как в нашем модуле)
  const visibleTasks = useMemo(() => {
    // 1. Сначала фильтруем как в оригинале
    let result = tasks.filter(FILTER_MAP[filter]);

    // 2. Затем сортируем, если включен переключатель
    if (sortEnabled) {
      result = sortByPriority(result);
    }
    return result;
  }, [tasks, filter, sortEnabled]);

  // Рендерим отфильтрованный и отсортированный список
  const taskList = visibleTasks.map((task) => (
    <Todo
      id={task.id}
      name={task.name}
      completed={task.completed}
      priority={task.priority} // Передаем приоритет в компонент Todo
      key={task.id}
      toggleTaskCompleted={toggleTaskCompleted}
      deleteTask={deleteTask}
      editTask={editTask}
    />
  ));

  const filterList = FILTER_NAMES.map((name) => (
    <FilterButton
      key={name}
      name={name}
      isPressed={name === filter}
      setFilter={setFilter}
    />
  ));

  const tasksNoun = taskList.length !== 1 ? "tasks" : "task";
  const headingText = `${taskList.length} ${tasksNoun} remaining`;

  const listHeadingRef = useRef(null);
  const prevTaskLength = usePrevious(tasks.length);

  useEffect(() => {
    if (tasks.length < prevTaskLength) {
      listHeadingRef.current.focus();
    }
  }, [tasks.length, prevTaskLength]);

  return (
    <div className="todoapp stack-large">
      <h1>TodoMatic</h1>
      <Form addTask={addTask} />
      <div className="filters btn-group stack-exception">{filterList}</div>

      {/* НОВОЕ: Вставляем наш переключатель сортировки */}
      <div style={{ margin: "1rem 0" }}>
        <SortToggle enabled={sortEnabled} onChange={setSortEnabled} />
      </div>

      <h2 id="list-heading" tabIndex="-1" ref={listHeadingRef}>
        {headingText}
      </h2>
      <ul
        aria-labelledby="list-heading"
        className="todo-list stack-large stack-exception"
        role="list"
      >
        {taskList}
      </ul>
    </div>
  );
}

export default App;
