// app.js - Progress Dashboard
(function(){
  const STORAGE_KEY = 'pd_tasks_v1';
  const dayLabels = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

  const addTaskForm = document.getElementById('addTaskForm');
  const taskNameInput = document.getElementById('taskName');
  const clearAllBtn = document.getElementById('clearAll');
  const tbody = document.getElementById('plannerBody');

  let tasks = load();

  // Init chart
  const ctx = document.getElementById('progressChart').getContext('2d');
  const chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: dayLabels,
      datasets: [{
        label: 'Completion %',
        data: [],
        backgroundColor: '#2c7be5',
        borderRadius: 8,
        maxBarThickness: 44
      }]
    },
    options: {
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: (v) => v + '%' },
          grid: { color: '#e5e7eb' }
        },
        x: { grid: { display: false } }
      },
      plugins: { legend: { display: false } }
    }
  });

  function save(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }
  function load(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultSeed();
    } catch { return defaultSeed(); }
  }
  function defaultSeed(){
    return [
      { id: uid(), name: 'Exercise', checks: Array(7).fill(false) },
      { id: uid(), name: 'Study', checks: Array(7).fill(false) },
      { id: uid(), name: 'Project Work', checks: Array(7).fill(false) },
      { id: uid(), name: 'Reading', checks: Array(7).fill(false) },
    ];
  }
  function uid(){ return Math.random().toString(36).slice(2,9); }

  function computePercentages(){
    if (!tasks.length) return Array(7).fill(0);
    const totals = Array(7).fill(0);
    for (const t of tasks){
      for (let d=0; d<7; d++) if (t.checks[d]) totals[d]++;
    }
    return totals.map(v => Math.round((v / tasks.length) * 100));
  }

  function updateChart(){
    chart.data.datasets[0].data = computePercentages();
    chart.update();
  }

  function render(){
    tbody.innerHTML = '';
    for (const task of tasks){
      const tr = document.createElement('tr');

      const nameTd = document.createElement('td');
      nameTd.textContent = task.name;
      tr.appendChild(nameTd);

      for (let d=0; d<7; d++){
        const td = document.createElement('td');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!task.checks[d];
        cb.addEventListener('change', () => {
          task.checks[d] = cb.checked;
          save();
          updateChart();
        });
        td.appendChild(cb);
        tr.appendChild(td);
      }

      const actionTd = document.createElement('td');
      actionTd.className = 'action-cell';
      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.textContent = 'Delete';
      del.title = 'Remove task';
      del.addEventListener('click', () => {
        tasks = tasks.filter(t => t.id !== task.id);
        save();
        render();
      });
      actionTd.appendChild(del);
      tr.appendChild(actionTd);

      tbody.appendChild(tr);
    }
    updateChart();
  }

  addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = taskNameInput.value.trim();
    if (!name) return;
    tasks.push({ id: uid(), name, checks: Array(7).fill(false) });
    taskNameInput.value='';
    save();
    render();
  });

  clearAllBtn.addEventListener('click', () => {
    if (!confirm('This will clear all tasks and progress. Continue?')) return;
    tasks = [];
    save();
    render();
  });

  // Initial render
  render();
})();
