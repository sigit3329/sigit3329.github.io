// Beranda portofolio
(function(){
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // === PENCARIAN PROJECT ===
  const searchInput = document.getElementById('projectSearch');
  const projectsGrid = document.getElementById('projectsGrid');
  const projectsEmpty = document.getElementById('projectsEmpty');
  if (searchInput && projectsGrid) {
    const cards = Array.from(projectsGrid.children).filter(el => el.classList.contains('card'));
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        const match = !q || text.includes(q);
        card.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });
      if (projectsEmpty) projectsEmpty.classList.toggle('show', visible === 0);
    });
  }

})();