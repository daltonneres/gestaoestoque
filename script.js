// Produtos iniciais
let products = [
  { name:"Camiseta Polo", qty:50, min:10, preparation:0, soldToday:5, returned:1 },
  { name:"Tênis Esportivo", qty:20, min:5, preparation:2, soldToday:3, returned:0 },
  { name:"Mochila Executiva", qty:15, min:3, preparation:0, soldToday:1, returned:0 },
  { name:"Relógio Smart", qty:8, min:5, preparation:1, soldToday:2, returned:0 },
  { name:"Fones de Ouvido", qty:25, min:5, preparation:0, soldToday:4, returned:0 },
  { name:"Caneca Personalizada", qty:40, min:10, preparation:0, soldToday:2, returned:0 }
];

const productForm = document.getElementById("productForm");
const productsTable = document.getElementById("productsTable").querySelector("tbody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const resetBtn = document.getElementById("resetBtn");

let statusChart, movementChart, flowChart, topProductsChart;

// Status do produto
function getStatus(p){
  if(p.preparation>0) return "Em Preparação";
  if(p.qty===0) return "Esgotado";
  if(p.qty<=p.min) return "Baixo Estoque";
  return "Em Estoque";
}

// Atualiza métricas
function updateMetrics(){
  document.getElementById("totalProducts").innerText = products.length;
  document.getElementById("inStock").innerText = products.filter(p=>p.qty>0).length;
  document.getElementById("inPreparation").innerText = products.reduce((a,b)=>a+b.preparation,0);
  document.getElementById("soldToday").innerText = products.reduce((a,b)=>a+b.soldToday,0);
  document.getElementById("returned").innerText = products.reduce((a,b)=>a+b.returned,0);
}

// Render tabela
function renderProducts(){
  productsTable.innerHTML="";
  const search = searchInput.value.toLowerCase();
  const filter = statusFilter.value;

  products.forEach((p,index)=>{
    const status = getStatus(p);
    if(p.name.toLowerCase().includes(search) && (filter==="Todos" || status===filter)){
      const row = document.createElement("tr");
      row.innerHTML=`
        <td>${p.name}</td>
        <td>${p.qty}</td>
        <td>${p.min}</td>
        <td><span class="badge ${status.replace(" ","")}">${status}</span></td>
        <td>
          <button class="send-btn" onclick="simulateSale(${index})">Venda</button>
          <button class="send-btn" onclick="simulatePreparation(${index})">Preparar</button>
          <button class="send-btn" onclick="simulateReturn(${index})">Retorno</button>
        </td>
      `;
      productsTable.appendChild(row);

      // alerta estoque baixo
      if(status==="Baixo Estoque") alert(`⚠️ Atenção: Produto "${p.name}" com estoque baixo!`);
    }
  });

  updateMetrics();
  renderCharts();
}

// Adicionar produto
productForm.addEventListener("submit",e=>{
  e.preventDefault();
  const name=document.getElementById("productName").value;
  const qty=parseInt(document.getElementById("productQty").value);
  const min=parseInt(document.getElementById("productMin").value);
  products.push({name,qty,min,preparation:0,soldToday:0,returned:0});
  productForm.reset();
  renderProducts();
});

// Reset demo
resetBtn.addEventListener("click",()=>{
  products=[];
  renderProducts();
});

// Filtros
searchInput.addEventListener("input",renderProducts);
statusFilter.addEventListener("change",renderProducts);

// Simulações manuais
function simulateSale(i){ if(products[i].qty>0){ products[i].qty--; products[i].soldToday++; renderProducts(); } }
function simulatePreparation(i){ if(products[i].qty>0){ products[i].qty--; products[i].preparation++; renderProducts(); } }
function simulateReturn(i){ products[i].qty++; products[i].returned++; renderProducts(); }

// Simulação automática
let salesFlow=[]; 
function autoMovement(){
  products.forEach(p=>{
    if(Math.random()<0.3 && p.qty>0){ p.qty--; p.soldToday++; }
    if(Math.random()<0.2 && p.qty>0){ p.qty--; p.preparation++; }
    if(Math.random()<0.1){ p.qty++; p.returned++; }
  });

  // fluxo de vendas
  const soldThisMinute = products.reduce((a,b)=>a+b.soldToday,0);
  salesFlow.push(soldThisMinute);
  if(salesFlow.length>12) salesFlow.shift(); 

  renderProducts();
}
setInterval(autoMovement,5000);

// Renderiza gráficos
function renderCharts(){
  const counts={ "Em Estoque":0,"Baixo Estoque":0,"Esgotado":0,"Em Preparação":0 };
  products.forEach(p=>counts[getStatus(p)]++);

  // Status
  const ctx=document.getElementById("statusChart").getContext("2d");
  if(statusChart) statusChart.destroy();
  statusChart=new Chart(ctx,{ type:"doughnut", data:{ labels:Object.keys(counts), datasets:[{data:Object.values(counts), backgroundColor:["#44bd32","#fbc531","#e84118","#8c7ae6"]}] }, options:{ responsive:true, plugins:{legend:{position:"bottom"}} } });

  // Movimentação
  const ctx2=document.getElementById("movementChart").getContext("2d");
  if(movementChart) movementChart.destroy();
  movementChart=new Chart(ctx2,{
    type:"bar",
    data:{
      labels:products.map(p=>p.name),
      datasets:[
        { label:"Vendidos", data:products.map(p=>p.soldToday), backgroundColor:"#0097e6" },
        { label:"Preparação", data:products.map(p=>p.preparation), backgroundColor:"#8c7ae6" },
        { label:"Retornados", data:products.map(p=>p.returned), backgroundColor:"#e84118" }
      ]
    }, options:{ responsive:true }
  });

  // Vendas por minuto
  const ctx3=document.getElementById("flowChart").getContext("2d");
  if(flowChart) flowChart.destroy();
  flowChart=new Chart(ctx3,{
    type:"line",
    data:{
      labels:salesFlow.map((_,i)=>`${i*10}s`),
      datasets:[{ label:"Vendas Simuladas", data:salesFlow, borderColor:"#44bd32", backgroundColor:"rgba(68,189,50,0.3)", tension:0.4 }]
    }, options:{ responsive:true }
  });

  // Top produtos vendidos
  const topProducts = [...products].sort((a,b)=>b.soldToday-a.soldToday).slice(0,3);
  const ctx4=document.getElementById("topProductsChart").getContext("2d");
  if(topProductsChart) topProductsChart.destroy();
  topProductsChart=new Chart(ctx4,{
    type:"bar",
    data:{
      labels:topProducts.map(p=>p.name),
      datasets:[{label:"Mais Vendidos", data:topProducts.map(p=>p.soldToday), backgroundColor:"#fbc531"}]
    }, options:{ responsive:true }
  });
}

// Inicial
renderProducts();
