const months = [
  "Baisakh","Jestha","Ashadh","Shrawan",
  "Bhadra","Ashwin","Kartik","Mangsir",
  "Poush","Magh","Falgun","Chaitra"
];

let currentMonth = months[0];
let transactions = [];
let chart;
let chartType = "bar";

const monthSelect = document.getElementById("monthSelect");

months.forEach(m=>{
  const opt=document.createElement("option");
  opt.value=m;
  opt.textContent=m;
  monthSelect.appendChild(opt);
});

monthSelect.addEventListener("change",()=>{
  currentMonth=monthSelect.value;
  loadData();
});

function saveTransaction(){
  const type=document.getElementById("type").value;
  const desc=document.getElementById("desc").value.trim();
  const amount=parseFloat(document.getElementById("amount").value);
  const editId=document.getElementById("editId").value;

  if(!desc || isNaN(amount) || amount<=0){
    alert("Enter valid data");
    return;
  }

  if(editId){
    const index=transactions.findIndex(t=>t.id==editId);
    transactions[index]={id:Number(editId),type,desc,amount};
    document.getElementById("editId").value="";
  } else {
    transactions.push({id:Date.now(),type,desc,amount});
  }

  saveData();
  render();
  clearForm();
}

function editTransaction(id){
  const t=transactions.find(t=>t.id==id);
  document.getElementById("type").value=t.type;
  document.getElementById("desc").value=t.desc;
  document.getElementById("amount").value=t.amount;
  document.getElementById("editId").value=t.id;
}

function deleteTransaction(id){
  transactions=transactions.filter(t=>t.id!=id);
  saveData();
  render();
}

function resetMonth(){
  if(confirm("Reset this month?")){
    transactions=[];
    saveData();
    render();
  }
}

function saveData(){
  localStorage.setItem(currentMonth,JSON.stringify(transactions));
}

function loadData(){
  transactions=JSON.parse(localStorage.getItem(currentMonth))||[];
  render();
}

function render(){
  let income=0, expense=0;
  const list=document.getElementById("transactionList");
  list.innerHTML="";

  transactions.forEach(t=>{
    if(t.type==="income") income+=t.amount;
    else expense+=t.amount;

    list.innerHTML+=`
      <div class="transaction">
        <span>${t.desc} - Rs ${t.amount}</span>
        <div>
          <button onclick="editTransaction(${t.id})">Edit</button>
          <button onclick="deleteTransaction(${t.id})">X</button>
        </div>
      </div>`;
  });

  const savings=income-expense;

  document.getElementById("income").innerText=income;
  document.getElementById("expense").innerText=expense;
  document.getElementById("savings").innerText=savings;

  updateChart(income,expense,savings);
}

function toggleChart(){
  chartType = chartType==="bar" ? "pie" : "bar";
  render();
}

function updateChart(income,expense,savings){
  if(chart) chart.destroy();

  chart=new Chart(document.getElementById("chart"),{
    type:chartType,
    data:{
      labels:["Income","Expense","Savings"],
      datasets:[{
        data:[income,expense,savings],
        backgroundColor:["#28a745","#dc3545","#007bff"]
      }]
    }
  });
}

function exportExcel(){
  const ws = XLSX.utils.json_to_sheet(transactions);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, currentMonth);
  XLSX.writeFile(wb, currentMonth+"_Budget.xlsx");
}

function clearForm(){
  document.getElementById("desc").value="";
  document.getElementById("amount").value="";
}

loadData();