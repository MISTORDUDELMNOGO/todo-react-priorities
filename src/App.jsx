import { useState, useRef, useEffect, useMemo } from "react";
import Form from "./components/Form";
import FilterButton from "./components/FilterButton";
import Todo from "./components/Todo";
import { nanoid } from "nanoid";
import { sortByPriority } from "./utils/sortTasks";
import { SortToggle } from "./components/SortToggle";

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

// Функция для загрузки задач из localStorage
function loadTasks() {
  try {
    const saved = localStorage.getItem("todo_tasks");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function App(props) {
  // Теперь задачи загружаются из localStorage
  const [tasks, setTasks] = useState(loadTasks);
  const [filter, setFilter] = useState("All");

  // Состояние для переключателя сортировки
  const [sortEnabled, setSortEnabled] = useState(
    () => localStorage.getItem("todo_sort_enabled") === "true"
  );

  // Сохраняем настройку сортировки
  useEffect(() => {
    localStorage.setItem("todo_sort_enabled", String(sortEnabled));
  }, [sortEnabled]);

  // Сохраняем задачи при каждом их изменении
  useEffect(() => {
    localStorage.setItem("todo_tasks", JSON.stringify(tasks));
  }, [tasks]);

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

  function editTask(id, newName, newPriority) {
    const editedTaskList = tasks.map((task) => {
      if (id === task.id) {
        return { ...task, name: newName, priority: newPriority };
      }
      return task;
    });
    setTasks(editedTaskList);
  }


  function addTask(name, priority) {
    const newTask = {
      id: "todo-" + nanoid(),
      name: name,
      completed: false,
      priority: priority,
      createdAt: Date.now()
    };
    setTasks([...tasks, newTask]);
  }

  const visibleTasks = useMemo(() => {
    let result = tasks.filter(FILTER_MAP[filter]);
    if (sortEnabled) {
      result = sortByPriority(result);
    }
    return result;
  }, [tasks, filter, sortEnabled]);

  const taskList = visibleTasks.map((task) => (
    <Todo
      id={task.id}
      name={task.name}
      completed={task.completed}
      priority={task.priority}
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
