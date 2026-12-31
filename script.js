const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
const dropdowns = [...document.querySelectorAll('.nav-dropdown')];

function closeDropdowns(except = null) {
  dropdowns.forEach(item => {
    if (item !== except) {
      item.classList.remove('open');
      item.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    }
  });
}

dropdowns.forEach(item => {
  const toggle = item.querySelector('.nav-dropdown-toggle');
  toggle?.addEventListener('click', () => {
    const shouldOpen = !item.classList.contains('open');
    closeDropdowns(item);
    item.classList.toggle('open', shouldOpen);
    toggle.setAttribute('aria-expanded', String(shouldOpen));
  });
});

menuButton?.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  closeDropdowns();
});

navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menu');
  closeDropdowns();
}));

document.addEventListener('click', event => {
  if (!event.target.closest('.nav-dropdown')) closeDropdowns();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeDropdowns();
    navigation?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }
});

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.main-nav .nav-link')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach(section => observer.observe(section));
}

document.querySelector('#year').textContent = new Date().getFullYear();

/* Pré-visualizador de sites: personalização em tempo real e exportação em PDF */
(() => {
  const $ = id => document.getElementById(id);
  const fields = ['brand-input','niche-input','headline-input','description-input','primary-color','background-color'];
  const updatePreview = () => {
    const brand = $('brand-input')?.value.trim() || 'Seu negócio';
    $('preview-brand').textContent = brand;
    $('preview-footer-brand').textContent = brand;
    $('preview-niche').textContent = $('niche-input').value.toLocaleUpperCase('pt-BR');
    $('preview-headline').textContent = $('headline-input').value || 'Uma presença digital à altura do seu trabalho.';
    $('preview-description').textContent = $('description-input').value || 'Apresente seu trabalho e conecte-se com novos clientes.';
    $('mock-site').style.setProperty('--mock-primary', $('primary-color').value);
    $('mock-site').style.setProperty('--mock-background', $('background-color').value);
    $('mock-logo').style.background = $('primary-color').value;
    $('builder-whatsapp').href = 'https://wa.me/557398135119?text=' + encodeURIComponent('Olá! Montei uma prévia de site para ' + brand + ', no segmento ' + $('niche-input').value + '. Gostaria de conversar sobre o desenvolvimento do projeto.');
  };
  fields.forEach(id => $(id)?.addEventListener('input', updatePreview));
  $('image-input')?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      $('mock-image').style.backgroundImage = 'linear-gradient(#1112,#1112),url("' + reader.result + '")';
      $('mock-image').querySelector('span').style.display = 'none';
      $('mock-image').querySelector('small').textContent = 'IMAGEM DO SEU PROJETO';
    };
    reader.readAsDataURL(file);
  });
  document.querySelectorAll('.niche-item[data-niche]').forEach(card => card.addEventListener('click', () => {
    const value = card.dataset.niche;
    const option = [...$('niche-input').options].find(item => item.text.toLowerCase().includes(value.toLowerCase()) || value.toLowerCase().includes(item.text.toLowerCase()));
    if (option) $('niche-input').value = option.value;
    else $('niche-input').value = value === 'Criador digital' ? 'Outro negócio' : value;
    updatePreview();
  }));
  $('download-preview')?.addEventListener('click', async () => {
    const button = $('download-preview');
    if (!window.html2canvas || !window.jspdf?.jsPDF) {
      alert('Não foi possível carregar o recurso de PDF. Verifique sua conexão e tente novamente.');
      return;
    }
    const oldText = button.textContent;
    button.disabled = true;
    button.textContent = 'Preparando seu PDF...';
    try {
      const canvas = await html2canvas($('mock-site'), {scale:2, useCORS:true, backgroundColor:'#ffffff'});
      const image = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({orientation:'landscape', unit:'mm', format:'a4'});
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min((pageWidth - 16) / canvas.width, (pageHeight - 16) / canvas.height);
      const width = canvas.width * ratio;
      const height = canvas.height * ratio;
      pdf.addImage(image, 'PNG', (pageWidth-width)/2, (pageHeight-height)/2, width, height);
      const filename = ($('brand-input').value.trim() || 'meu-site').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'meu-site';
      pdf.save('previa-' + filename + '.pdf');
    } catch (error) {
      console.error(error);
      alert('Ocorreu um erro ao gerar o PDF. Tente novamente.');
    } finally {
      button.disabled = false;
      button.textContent = oldText;
    }
  });
  updatePreview();
})();
