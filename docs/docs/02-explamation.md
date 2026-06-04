# Software Engineering Principles in "The Wahala Sorter"

Even though this app is relatively small, it is built using several professional software engineering principles. Here is a breakdown of the key principles used, what they mean in plain English, and exactly where you can find them in `App.jsx`.

---

## 1. Single Source of Truth (SSOT)
**What it means in plain words:** 
Instead of having different parts of the application try to remember information separately (which can lead to mix-ups and disagreements), you store the main information in exactly one place. Everyone looks at that one central place to know what's going on.

**Where it appears:**
**Line 33:** `const [data, setData] = useState(initialData);`
Here, the `data` state is the central "brain" for the whole app. It stores the tasks, the columns, and the order of the columns all in one main object. The rest of the app just reads from this single source.

---

## 2. Immutability
**What it means in plain words:** 
When you need to update a piece of information, you never change it directly. Instead, you make a complete copy of it, apply your changes to the copy, and then replace the old version entirely. This prevents weird bugs where data changes unexpectedly while someone else is looking at it.

**Where it appears:**
**Line 55:** `const newTaskIds = Array.from(startColumn.taskIds);`
**Lines 64-70:** 
```javascript
const newState = {
  ...data,
  columns: {
    ...data.columns,
    [newColumn.id]: newColumn,
  },
};
```
When moving a task, the code doesn't just shove the new task into the old column array. It copies the array (`Array.from`), modifies the copy, and uses the "spread operator" (`...data`) to build a brand new state object.

---

## 3. DRY (Don't Repeat Yourself)
**What it means in plain words:** 
If you find yourself writing the exact same code multiple times, you should rewrite it so the computer does the repeating for you. This makes your code shorter, easier to read, and easier to fix if you make a mistake.

**Where it appears:**
**Line 186:** `{data.columnOrder.map((columnId) => {`
**Line 204:** `{tasks.map((task, index) => (`
Instead of writing out the HTML code for the "Now" column, then copying and pasting it for the "Soon" column and the "Later" column, the code uses `.map()` to write the column structure once and loop through it automatically for however many columns exist.

---

## 4. Guard Clauses (Early Returns)
**What it means in plain words:** 
When a function starts, immediately check for any problems or reasons why the function shouldn't run. If there's a problem, stop immediately (return). This prevents you from writing deep, confusing "if-else" tunnels and keeps the main logic clean.

**Where it appears:**
**Lines 39-41:** 
```javascript
if (!destination) {
  return;
}
```
**Line 114:** `if (!content) return;`
When dragging a task (`onDragEnd`), the very first thing the app does is check if the task was dropped outside a bucket. If it was, it stops immediately. In `addTask`, if the text box is empty, it stops immediately rather than trying to create an empty task.

---

## 5. Separation of Concerns (SoC)
**What it means in plain words:** 
Breaking a large program into distinct sections so that each section handles one specific job. For example, keeping the "data setup" separate from the "app logic".

**Where it appears:**
**Lines 7-30:** 
```javascript
const initialColumns = { ... }
const initialData = { ... }
```
The raw starting data is defined at the very top, completely outside of the main `App()` function. This separates the *configuration* of the data from the *behavior* of the app.

---

## 6. Event-Driven Programming
**What it means in plain words:** 
The program doesn't just run top-to-bottom and finish. Instead, it sets up "listeners" and waits for things to happen (like a user clicking a mouse or pressing a keyboard key). When that specific event happens, it triggers a specific action.

**Where it appears:**
**Line 244:** `onChange={(e) => setNewTaskContent({ ...newTaskContent, [column.id]: e.target.value })}`
**Line 245:** `onKeyDown={(e) => e.key === 'Enter' && addTask(column.id)}`
The input box sits there and waits for the user to type (`onChange`) or press the Enter key (`onKeyDown`), which then triggers the app to update its memory or add a new task.

---

## 7. Unique Identification (Keys)
**What it means in plain words:** 
When you have a list of items that can change, move, or be deleted, you must give every single item a completely unique ID badge. This way, even if two items look exactly the same, the computer never gets confused about which one is which.

**Where it appears:**
**Line 116:** `const newTaskId = uuidv4();`
**Line 206:** `<Draggable key={task.id} draggableId={task.id} index={index}>`
When a task is created, `uuidv4()` generates a random, completely unique string (like `1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed`). This ensures React and the Drag-and-Drop system never lose track of a task when it's moving between columns.
