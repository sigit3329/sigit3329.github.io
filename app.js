const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const search = document.getElementById('projectSearch');
const grid = document.getElementById('projectsGrid');
const category = document.getElementById('projectCategory');
const status = document.getElementById('projectStatus');
const empty = document.getElementById('projectsEmpty');

if (grid && search && category && status && empty) {
  const projects = [...grid.querySelectorAll('.card')].map(card => ({
    card,
    categories: (card.dataset.category || '').split('|').filter(Boolean),
    status: card.dataset.status || '',
    text: (card.textContent + ' ' + (card.dataset.category || '')).toLowerCase(),
  }));
  const fill = (select, values) => {
    for (const value of [...new Set(values)].filter(Boolean).sort()) {
      select.add(new Option(value, value));
    }
  };
  fill(category, projects.flatMap(project => project.categories));
  fill(status, projects.map(project => project.status));

  function updateProjects() {
    const query = search.value.trim().toLowerCase();
    const filtering = Boolean(query || category.value || status.value);
    let visible = 0;
    for (const project of projects) {
      const match = project.text.includes(query)
        && (!category.value || project.categories.includes(category.value))
        && (!status.value || project.status === status.value);
      project.card.classList.toggle('is-hidden', !match);
      visible += Number(match);
    }
    empty.hidden = !filtering || visible !== 0;
    empty.classList.toggle('show', !empty.hidden);
  }
  search.addEventListener('input', updateProjects);
  category.addEventListener('change', updateProjects);
  status.addEventListener('change', updateProjects);
  window.addEventListener('pageshow', updateProjects);
  updateProjects();
}
