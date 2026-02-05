// script.js - NEXO WEAR - COM SEU PIX REAL

// Variáveis globais
let carrinho = [];
let total = 0;
const SUA_CHAVE_PIX = "56029f55-7e61-4d0b-bf2c-c1d486874e5d"; // SUA CHAVE PIX AQUI

// Elementos do DOM
const cartCount = document.getElementById('cartCount');
const modalCarrinho = document.getElementById('modalCarrinho');
const modalPix = document.getElementById('modalPix');
const listaCarrinho = document.getElementById('listaCarrinho');
const totalCarrinho = document.getElementById('totalCarrinho');
const contadorFlutuante = document.getElementById('contadorFlutuante');
const btnFlutuante = document.getElementById('btnFlutuanteCarrinho');
const valorPix = document.getElementById('valorPix');
const qrPixReal = document.getElementById('qrPixReal');
const codigoPixReal = document.getElementById('codigoPixReal');
const vencimentoPix = document.getElementById('vencimentoPix');

// Data de vencimento (24 horas a partir de agora)
function calcularVencimento() {
  const agora = new Date();
  agora.setHours(agora.getHours() + 24);
  return agora.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Atualizar contador do carrinho
function atualizarContador() {
  const totalItens = carrinho.reduce((sum, item) => sum + item.quantidade, 0);
  cartCount.textContent = totalItens;
  contadorFlutuante.textContent = totalItens;
  
  // Mostrar/ocultar botão flutuante
  if (totalItens > 0) {
    btnFlutuante.style.display = 'flex';
  } else {
    btnFlutuante.style.display = 'none';
  }
}

// Adicionar ao carrinho
function addCarrinho(nome, preco, imagem) {
  // Verificar se o item já existe no carrinho
  const itemExistente = carrinho.find(item => item.nome === nome);
  
  if (itemExistente) {
    // Se já existe, aumenta a quantidade
    itemExistente.quantidade++;
  } else {
    // Se não existe, adiciona novo item
    carrinho.push({
      nome: nome,
      preco: preco,
      imagem: imagem,
      quantidade: 1
    });
  }
  
  // Atualizar interface
  atualizarCarrinho();
  atualizarContador();
  
  // Feedback visual
  mostrarFeedback(`✓ ${nome} adicionado ao carrinho!`);
}

// Remover item do carrinho
function removerItem(index) {
  if (carrinho[index].quantidade > 1) {
    carrinho[index].quantidade--;
  } else {
    carrinho.splice(index, 1);
  }
  atualizarCarrinho();
  atualizarContador();
}

// Atualizar lista do carrinho
function atualizarCarrinho() {
  // Limpar lista
  listaCarrinho.innerHTML = '';
  total = 0;
  
  // Adicionar itens
  carrinho.forEach((item, index) => {
    const subtotal = item.preco * item.quantidade;
    total += subtotal;
    
    const li = document.createElement('li');
    li.innerHTML = `
      <img src="${item.imagem}" alt="${item.nome}" style="width: 50px; height: 50px; border-radius: 5px; object-fit: cover;">
      <span style="flex-grow: 1; margin: 0 10px;">
        <strong>${item.nome}</strong><br>
        <small>Quantidade: ${item.quantidade}</small>
      </span>
      <span style="color: #00ff9c; font-weight: bold; margin: 0 10px;">
        R$ ${subtotal.toFixed(2)}
      </span>
      <button onclick="removerItem(${index})" style="background: #ff3b3b; color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer;">
        ✖
      </button>
    `;
    li.style.display = 'flex';
    li.style.alignItems = 'center';
    li.style.padding = '10px';
    li.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
    li.style.marginBottom = '5px';
    
    listaCarrinho.appendChild(li);
  });
  
  // Atualizar total
  totalCarrinho.textContent = total.toFixed(2);
  
  // Salvar no localStorage
  salvarCarrinho();
}

// Limpar carrinho
function limparCarrinho() {
  if (carrinho.length === 0) {
    alert('Carrinho já está vazio!');
    return;
  }
  
  if (confirm('Tem certeza que deseja limpar o carrinho?')) {
    carrinho = [];
    atualizarCarrinho();
    atualizarContador();
    fecharCarrinho();
  }
}

// Salvar carrinho no localStorage
function salvarCarrinho() {
  localStorage.setItem('carrinhoNexoWear', JSON.stringify(carrinho));
}

// Carregar carrinho do localStorage
function carregarCarrinho() {
  const carrinhoSalvo = localStorage.getItem('carrinhoNexoWear');
  if (carrinhoSalvo) {
    carrinho = JSON.parse(carrinhoSalvo);
    atualizarCarrinho();
    atualizarContador();
  }
}

// Feedback visual
function mostrarFeedback(mensagem) {
  // Criar elemento de feedback
  const feedback = document.createElement('div');
  feedback.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: linear-gradient(135deg, #00ff9c, #00b8ff);
    color: black;
    padding: 12px 20px;
    border-radius: 8px;
    font-weight: bold;
    z-index: 1000;
    box-shadow: 0 4px 12px rgba(0, 255, 156, 0.3);
    animation: slideIn 0.3s ease, fadeOut 0.3s ease 2s forwards;
  `;
  
  feedback.textContent = mensagem;
  document.body.appendChild(feedback);
  
  // Remover após 2.3 segundos
  setTimeout(() => {
    if (feedback.parentNode) {
      feedback.remove();
    }
  }, 2300);
}

// GERAR CÓDIGO PIX REAL COM SUA CHAVE
function gerarCodigoPix(valor, descricao = "Pagamento NEXO WEAR") {
  // Formatando o valor para o padrão PIX (sem vírgula, com 2 casas decimais)
  const valorFormatado = valor.toFixed(2).replace('.', '');
  
  // Gerando ID da transação único
  const txid = "NEXO" + Date.now().toString().slice(-8);
  
  // Montando o payload PIX (padrão BR)
  // https://www.bcb.gov.br/estabilidadefinanceira/pix
  const payload = [
    "000201", // Payload Format Indicator
    "010212", // Ponto de iniciação do QR Code dinâmico
    "26", // Merchant Account Information
    "0014br.gov.bcb.pix", // GUI
    "01" + (SUA_CHAVE_PIX.length).toString().padStart(2, '0') + SUA_CHAVE_PIX, // Chave PIX
    "52040000", // Merchant Category Code
    "5303986", // Moeda (986 = Real)
    "54" + (valorFormatado.length).toString().padStart(2, '0') + valorFormatado, // Valor
    "5802BR", // País
    "5901N", // Nome do beneficiário (N = NEXO WEAR)
    "6001S", // Cidade (S = São Paulo)
    "6207", // Additional Data Field
    "05" + (txid.length).toString().padStart(2, '0') + txid, // TXID
    "6304" // CRC16
  ].join('');
  
  // Calculando CRC16
  const crc = calcularCRC16(payload);
  
  // Retornando código completo
  return payload + crc;
}

// Função para calcular CRC16 (necessário para PIX)
function calcularCRC16(payload) {
  let crc = 0xFFFF;
  let polynomial = 0x1021;
  
  for (let i = 0; i < payload.length; i++) {
    crc ^= (payload.charCodeAt(i) << 8);
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ polynomial;
      } else {
        crc = crc << 1;
      }
    }
  }
  
  crc = crc & 0xFFFF;
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Gerar QR Code usando API do Google Charts
function gerarQRCodePix(valor) {
  const codigoPix = gerarCodigoPix(valor);
  
  // Atualizar o campo de texto
  codigoPixReal.value = codigoPix;
  
  // Gerar QR Code usando Google Charts API
  const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=250x250&chl=${encodeURIComponent(codigoPix)}&chco=000000&chld=L|0`;
  qrPixReal.src = qrUrl;
  
  return codigoPix;
}

// Gerar pedido PIX real
function gerarPixReal() {
  if (carrinho.length === 0) {
    alert('Adicione itens ao carrinho primeiro!');
    return;
  }
  
  // Fechar modal do carrinho
  fecharCarrinho();
  
  // Atualizar valor no modal PIX
  valorPix.textContent = total.toFixed(2);
  vencimentoPix.textContent = calcularVencimento();
  
  // Gerar QR Code e código PIX
  const codigoPix = gerarQRCodePix(total);
  
  // Abrir modal PIX
  modalPix.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  
  // Mostrar informações importantes
  console.log("💰 PIX Gerado com Sucesso!");
  console.log("Valor: R$", total.toFixed(2));
  console.log("Chave PIX:", SUA_CHAVE_PIX);
  console.log("Código PIX (primeiros 50 chars):", codigoPix.substring(0, 50) + "...");
}

// Copiar código PIX
function copiarCodigoPix() {
  if (!codigoPixReal.value) {
    alert('Gere um código PIX primeiro!');
    return;
  }
  
  codigoPixReal.select();
  codigoPixReal.setSelectionRange(0, 99999);
  
  try {
    navigator.clipboard.writeText(codigoPixReal.value)
      .then(() => {
        mostrarFeedback('✅ Código PIX copiado! Cole no seu app bancário.');
      })
      .catch(err => {
        // Fallback para navegadores antigos
        document.execCommand('copy');
        mostrarFeedback('✅ Código PIX copiado! Cole no seu app bancário.');
      });
  } catch (err) {
    document.execCommand('copy');
    mostrarFeedback('✅ Código PIX copiado! Cole no seu app bancário.');
  }
}

// Abrir carrinho
function abrirCarrinho() {
  modalCarrinho.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

// Fechar carrinho
function fecharCarrinho() {
  modalCarrinho.style.display = 'none';
  document.body.style.overflow = 'auto';
}

// Fechar modal PIX
function fecharModalPix() {
  modalPix.style.display = 'none';
  document.body.style.overflow = 'auto';
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
  if (event.target === modalCarrinho) {
    fecharCarrinho();
  }
  if (event.target === modalPix) {
    fecharModalPix();
  }
}

// Tecla ESC para fechar modais
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    fecharCarrinho();
    fecharModalPix();
  }
});

// Adicionar animações CSS dinamicamente
function adicionarAnimacoes() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes fadeOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }
    
    /* Botão flutuante */
    #btnFlutuanteCarrinho {
      display: none;
      position: fixed;
      bottom: 30px;
      right: 30px;
      background: linear-gradient(135deg, #00ff9c, #00b8ff);
      color: black;
      border: none;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      font-size: 1.5rem;
      cursor: pointer;
      box-shadow: 0 5px 20px rgba(0, 255, 156, 0.4);
      z-index: 99;
      transition: all 0.3s;
      align-items: center;
      justify-content: center;
    }
    
    #btnFlutuanteCarrinho:hover {
      transform: scale(1.1);
    }
    
    #contadorFlutuante {
      position: absolute;
      top: -5px;
      right: -5px;
      background: #ff3b3b;
      color: white;
      font-size: 0.8rem;
      padding: 3px 8px;
      border-radius: 50%;
      min-width: 20px;
      text-align: center;
    }
    
    /* Modal */
    .modal {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.95);
      z-index: 1000;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.3s ease;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .modal-content {
      animation: slideUp 0.3s ease;
    }
    
    @keyframes slideUp {
      from {
        transform: translateY(30px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);
}

// WhatsApp com comprovante
function enviarWhatsApp() {
  const numero = "5563999145241"; // Seu número do WhatsApp
  const mensagem = `Olá! Acabei de fazer um pedido no NEXO WEAR no valor de R$ ${total.toFixed(2)}. Segue comprovante em anexo.`;
  const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, '_blank');
}

// Adicionar botão de WhatsApp no footer (opcional)
function adicionarBotaoWhatsApp() {
  const footerLinks = document.querySelector('.footer a');
  if (footerLinks) {
    footerLinks.href = "https://wa.me/5563999145241";
    footerLinks.target = "_blank";
    footerLinks.innerHTML = "📱 Fale conosco no WhatsApp";
  }
}

// Inicializar quando a página carrega
window.onload = function() {
  carregarCarrinho();
  adicionarAnimacoes();
  atualizarContador();
  adicionarBotaoWhatsApp();
  
  // Inicializar data de vencimento
  vencimentoPix.textContent = calcularVencimento();
  
  console.log("🛍️ NEXO WEAR - Loja Online");
  console.log("💰 Seu PIX está configurado:", SUA_CHAVE_PIX);
};

// Tornar funções disponíveis globalmente
window.addCarrinho = addCarrinho;
window.removerItem = removerItem;
window.limparCarrinho = limparCarrinho;
window.gerarPixReal = gerarPixReal;
window.copiarCodigoPix = copiarCodigoPix;
window.abrirCarrinho = abrirCarrinho;
window.fecharCarrinho = fecharCarrinho;
window.fecharModalPix = fecharModalPix;
window.enviarWhatsApp = enviarWhatsApp;