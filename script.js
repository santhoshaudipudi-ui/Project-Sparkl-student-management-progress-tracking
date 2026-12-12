// Project SparkL — simulated student records sourced from the supplied workbook.
const students = [
  {
    "uid": "SIM001",
    "name": "Aarav Kumar",
    "centre": "Centre 1",
    "motherTongue": "Kannada",
    "schoolGrade": "Class 4"
  },
  {
    "uid": "SIM002",
    "name": "Ananya Rao",
    "centre": "Centre 1",
    "motherTongue": "Telugu",
    "schoolGrade": "Class 5"
  },
  {
    "uid": "SIM003",
    "name": "Ishaan Patel",
    "centre": "Centre 1",
    "motherTongue": "Hindi",
    "schoolGrade": "Class 3"
  },
  {
    "uid": "SIM004",
    "name": "Meera Reddy",
    "centre": "Centre 2",
    "motherTongue": "Telugu",
    "schoolGrade": "Class 4"
  },
  {
    "uid": "SIM005",
    "name": "Vihaan Shetty",
    "centre": "Centre 2",
    "motherTongue": "Kannada",
    "schoolGrade": "Class 5"
  },
  {
    "uid": "SIM006",
    "name": "Diya Nair",
    "centre": "Centre 2",
    "motherTongue": "Malayalam",
    "schoolGrade": "Class 3"
  },
  {
    "uid": "SIM007",
    "name": "Kabir Singh",
    "centre": "Centre 3",
    "motherTongue": "Hindi",
    "schoolGrade": "Class 4"
  },
  {
    "uid": "SIM008",
    "name": "Saanvi Das",
    "centre": "Centre 3",
    "motherTongue": "Bengali",
    "schoolGrade": "Class 5"
  },
  {
    "uid": "SIM009",
    "name": "Reyansh Gowda",
    "centre": "Centre 4",
    "motherTongue": "Kannada",
    "schoolGrade": "Class 3"
  },
  {
    "uid": "SIM010",
    "name": "Aadhya Sharma",
    "centre": "Centre 4",
    "motherTongue": "Hindi",
    "schoolGrade": "Class 4"
  }
];

const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const showAllButton = document.getElementById("showAll");
const studentRows = document.getElementById("studentRows");
const tableWrap = document.getElementById("tableWrap");
const emptyState = document.getElementById("emptyState");
const studentCount = document.getElementById("studentCount");
const countCaption = document.getElementById("countCaption");
const recordLabel = document.getElementById("recordLabel");
const footerCount = document.getElementById("footerCount");

function initials(name) {
  return name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
}

function renderStudents(records) {
  studentRows.innerHTML = records.map(student => `
    <tr>
      <td>
        <div class="student-cell">
          <span class="avatar" aria-hidden="true">${initials(student.name)}</span>
          <span class="student-name">${escapeHTML(student.name)}</span>
        </div>
      </td>
      <td><span class="uid-pill">${escapeHTML(student.uid)}</span></td>
      <td><span class="centre-text"><span class="centre-mark"></span>${escapeHTML(student.centre)}</span></td>
      <td>${escapeHTML(student.motherTongue)}</td>
      <td><span class="grade-pill">${escapeHTML(student.schoolGrade)}</span></td>
    </tr>`).join("");

  const total = records.length;
  studentCount.textContent = total;
  countCaption.textContent = total === 1 ? "Matching student record" : "Matching student records";
  recordLabel.textContent = `${total} ${total === 1 ? "record" : "records"}`;
  footerCount.textContent = `Showing ${total} of ${students.length} students`;
  const hasResults = total > 0;
  tableWrap.hidden = !hasResults;
  emptyState.hidden = hasResults;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function filterStudents() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  clearSearch.hidden = query.length === 0;
  const matches = students.filter(student =>
    student.name.toLocaleLowerCase().includes(query) ||
    student.uid.toLocaleLowerCase().includes(query)
  );
  renderStudents(matches);
}

function resetSearch() {
  searchInput.value = "";
  filterStudents();
  searchInput.focus();
}

searchInput.addEventListener("input", filterStudents);
clearSearch.addEventListener("click", resetSearch);
showAllButton.addEventListener("click", resetSearch);

// Initial render: all ten simulated records.
renderStudents(students);
