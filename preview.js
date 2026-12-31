(() => {
  const $ = id => document.getElementById(id);
  const form = $('detailed-builder-form');
  if (!form) return;
  const products = $('product-fields');
  const maxProducts = 6;
  const safe = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const brand = () => $('d-brand').value.trim() || 'Seu negócio';
  const productData = () => [...products.querySelectorAll('.product-field')].map(card => ({
    name: card.querySelector('.product-name').value.trim(),
    description: card.querySelector('.product-description').value.trim()
  })).filter(item => item.name || item.description);
  function update() {
    $('d-preview-brand').textContent = brand();
    $('d-preview-footer').textContent = brand();
    $('d-preview-niche').textContent = $('d-niche').value.toLocaleUpperCase('pt-BR');
    $('d-preview-headline').textContent = $('d-headline').value || 'Uma presença digital à altura do seu trabalho.';
    $('d-preview-description').textContent = $('d-description').value;
    $('d-preview-about').textContent = $('d-about').value;
    $('d-preview-cta').textContent = ($('d-cta').value || 'Conheça nosso trabalho') + ' ↗';
    $('d-mock-site').style.setProperty('--d-primary', $('d-primary').value);
    $('d-mock-site').style.setProperty('--d-background', $('d-background').value);
    $('d-preview-products').innerHTML = productData().map((item,index) => '<article><span>' + (index+1).toString().padStart(2,'0') + '</span><b>' + safe(item.name || 'Produto ou serviço') + '</b><p>' + safe(item.description || 'Descrição do produto ou serviço.') + '</p></article>').join('') || '<article><span>✦</span><b>Seus produtos e serviços</b><p>Adicione itens para apresentá-los nesta área.</p></article>';
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  $('add-product').addEventListener('click', () => {
    if (products.querySelectorAll('.product-field').length >= maxProducts) {
      alert('Você pode adicionar até 6 produtos ou serviços nesta prévia.');
      return;
    }
    const card = document.createElement('article');
    card.className = 'product-field';
    card.innerHTML = '<label>Nome do produto ou serviço<input class="product-name" maxlength="55" placeholder="Nome do produto ou serviço"></label><label>Descrição adicional<textarea class="product-description" rows="2" maxlength="180" placeholder="Explique benefícios, características ou detalhes..."></textarea></label><button type="button" class="remove-product">Remover item</button>';
    products.appendChild(card);
    update();
  });
  products.addEventListener('click', event => {
    if (event.target.classList.contains('remove-product')) {
      event.target.closest('.product-field').remove();
      update();
    }
  });
  function loadImage(inputId, targetId, placeholderText) {
    $(inputId).addEventListener('change', event => {
      const file = event.target.files?.[0];
      if (!file || !file.type.startsWith('image/')) return;
      if (file.size > 8 * 1024 * 1024) {
        alert('Escolha uma imagem de até 8 MB.');
        event.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (targetId === 'd-mock-cover') {
          $(targetId).style.backgroundImage = 'linear-gradient(#0002,#0002),url("' + reader.result + '")';
          $(targetId).querySelector('span').style.display = 'none';
          $(targetId).querySelector('small').textContent = 'IMAGEM DO PROJETO';
        } else {
          $('d-mock-logo').innerHTML = '<img alt="Logotipo" src="' + reader.result + '">';
        }
      };
      reader.readAsDataURL(file);
    });
  }
  loadImage('d-image','d-mock-cover');
  loadImage('d-logo','d-mock-logo');
  function phoneDigits() {
    const raw = $('d-phone').value.replace(/\D/g,'');
    return raw ? (raw.startsWith('55') ? raw : '55' + raw) : '557398135119';
  }
  function message() {
    const lines = [
      'Olá! Quero conversar sobre o desenvolvimento de um site.',
      'Marca: ' + brand(),
      'Segmento: ' + $('d-niche').value,
      'Estilo: ' + $('d-style').value,
      'Título: ' + $('d-headline').value,
      'Descrição: ' + $('d-description').value,
      'Sobre: ' + $('d-about').value,
      'Produtos/serviços: ' + productData().map(item => item.name + ' — ' + item.description).join(' | '),
      'Rede social: ' + $('d-social').value
    ];
    return lines.join('\n');
  }
  function goWhatsApp() {
    const phone = phoneDigits();
    window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(message()), '_blank', 'noopener');
  }
  $('d-whatsapp').addEventListener('click', goWhatsApp);
  $('d-preview-contact').addEventListener('click', goWhatsApp);
  $('d-download').addEventListener('click', async () => {
    const button = $('d-download');
    if (!window.html2canvas || !window.jspdf?.jsPDF) {
      alert('Não foi possível carregar as ferramentas de PDF. Verifique sua conexão e tente novamente.');
      return;
    }
    button.disabled = true;
    const original = button.textContent;
    button.textContent = 'Gerando apresentação...';
    try {
      const canvas = await html2canvas($('d-mock-site'), {scale:2,useCORS:true,backgroundColor:'#ffffff'});
      const {jsPDF} = window.jspdf;
      const pdf = new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min((pageWidth-14)/canvas.width,(pageHeight-14)/canvas.height);
      const width=canvas.width*ratio,height=canvas.height*ratio;
      pdf.addImage(canvas.toDataURL('image/png'),'PNG',(pageWidth-width)/2,(pageHeight-height)/2,width,height);
      const filename = brand().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'projeto';
      pdf.save('previa-site-' + filename + '.pdf');
    } catch(error) {
      console.error(error);
      alert('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
      button.disabled = false;
      button.textContent = original;
    }
  });
  $('year').textContent = new Date().getFullYear();
  update();
})();