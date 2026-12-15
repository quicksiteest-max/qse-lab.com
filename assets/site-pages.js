const servicesMenu = document.querySelector('.qse-site-services');

if (servicesMenu) {
  document.addEventListener('click', event => {
    if (!servicesMenu.contains(event.target)) servicesMenu.open = false;
  });

  servicesMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && servicesMenu.open) {
      servicesMenu.open = false;
      servicesMenu.querySelector('summary').focus();
    }
  });
}

const projectForm = document.forms['project-request'];
if (projectForm) {
  const project = new URLSearchParams(location.search).get('project');
  const projectType = projectForm.elements.project_type;
  const budget = projectForm.elements.budget;

  if (project && [...projectType.options].some(option => option.value === project)) {
    projectType.value = project;
    if ([...budget.options].some(option => option.value === project)) budget.value = project;

    document.querySelectorAll('.language-switcher a').forEach(link => {
      const target = new URL(link.href);
      target.searchParams.set('project', project);
      link.href = target.href;
    });
  }
}

document.addEventListener('click', event => {
  const toggle = document.querySelector('.qse-menu-toggle');
  if (!toggle) return;
  if (toggle.contains(event.target)) {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  } else if (!event.target.closest('.qse-site-nav summary')) {
    toggle.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', event => {
  const open = document.querySelector('.qse-menu-toggle[aria-expanded="true"]');
  if (open && event.key === 'Escape') {
    open.setAttribute('aria-expanded', 'false');
    open.focus();
  }
});
