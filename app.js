const API_BASE = "http://127.0.0.1:8000";
const demoProducts = [
  {name:"Indigo Handwoven Stole",category:"Textiles",artisan:"Lakshmi · Erode",price:1250,description:"A soft handwoven cotton stole with traditional indigo patterns.",image:"https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=700&q=80"},
  {name:"Terracotta Table Vase",category:"Pottery",artisan:"Meena · Madurai",price:850,description:"A small-batch clay vase shaped and finished by hand.",image:"https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=700&q=80"},
  {name:"Brass Leaf Earrings",category:"Jewellery",artisan:"Revathi · Salem",price:620,description:"Lightweight handmade brass earrings inspired by nature.",image:"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=700&q=80"},
  {name:"Woven Cane Basket",category:"Basketry",artisan:"Selvi · Namakkal",price:980,description:"A reusable basket woven from natural cane.",image:"https://images.unsplash.com/photo-1593085260707-5377ba37f868?auto=format&fit=crop&w=700&q=80"},
  {name:"Hand-painted Wall Plate",category:"Home Decor",artisan:"Kavitha · Thanjavur",price:1450,description:"Decorative handmade plate featuring a traditional art style.",image:"https://images.unsplash.com/photo-1576021182211-9ea8dced3690?auto=format&fit=crop&w=700&q=80"},
  {name:"Cotton Table Runner",category:"Textiles",artisan:"Malar · Coimbatore",price:1100,description:"A woven cotton runner for everyday tables.",image:"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80"}
];
let activeCategory = "All";
const productGrid = document.getElementById("productGrid");
function renderProducts(){
  const q = document.getElementById("search").value.toLowerCase();
  const items = demoProducts.filter(p => (activeCategory==="All" || p.category===activeCategory) && [p.name,p.category,p.artisan].join(" ").toLowerCase().includes(q));
  productGrid.innerHTML = items.length ? items.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"></div><div class="product-info"><small>${p.category} · ${p.artisan}</small><h3>${p.name}</h3><p>${p.description}</p><div class="product-bottom"><b>₹${p.price.toLocaleString("en-IN")}</b><span>Artisan-made</span></div></div></article>`).join("") : `<p>No matching crafts found.</p>`;
}
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");activeCategory=btn.dataset.category;renderProducts()}));
document.getElementById("search").addEventListener("input",renderProducts);
renderProducts();

const imageInput=document.getElementById("productImage"), preview=document.getElementById("preview"), placeholder=document.getElementById("uploadPlaceholder");
imageInput.addEventListener("change",()=>{
  const file=imageInput.files[0]; if(!file)return;
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)){showToast("Please choose a JPG, PNG or WEBP image.");imageInput.value="";return;}
  if(file.size>8*1024*1024){showToast("Image must be smaller than 8 MB.");imageInput.value="";return;}
  preview.src=URL.createObjectURL(file);preview.hidden=false;placeholder.hidden=true;
});
function showToast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3000)}

const voiceBtn=document.getElementById("voiceBtn"), voiceStatus=document.getElementById("voiceStatus");
voiceBtn.addEventListener("click",()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){voiceStatus.textContent="Speech input is not supported in this browser. Try a supported browser.";return;}
  const rec=new SR();rec.lang=document.getElementById("language").value==="Tamil"?"ta-IN":"en-IN";rec.interimResults=false;
  voiceStatus.textContent="Listening… speak now.";
  rec.onresult=e=>{const spoken=e.results[0][0].transcript;const notes=document.getElementById("artisanNotes");notes.value=(notes.value+" "+spoken).trim();voiceStatus.textContent="Voice text added. Please review it.";};
  rec.onerror=()=>voiceStatus.textContent="Could not capture voice. You can type the details instead.";
  rec.onend=()=>{if(voiceStatus.textContent==="Listening… speak now.")voiceStatus.textContent="Voice capture ended.";};
  rec.start();
});

document.getElementById("generateBtn").addEventListener("click",async()=>{
  const file=imageInput.files[0]; if(!file){showToast("Upload a product image first.");return;}
  const btn=document.getElementById("generateBtn");btn.disabled=true;btn.textContent="Analyzing image…";
  const fd=new FormData();fd.append("image",file);fd.append("notes",document.getElementById("artisanNotes").value);fd.append("language",document.getElementById("language").value);
  try{
    const res=await fetch(`${API_BASE}/api/catalog/generate`,{method:"POST",body:fd});
    const data=await res.json();if(!res.ok)throw new Error(data.detail||"Catalog generation failed.");
    document.getElementById("title").value=data.title||"";
    document.getElementById("category").value=data.category||"";
    document.getElementById("description").value=data.description||"";
    document.getElementById("price").value=data.suggested_price||"";
    document.getElementById("tags").value=(data.tags||[]).join(", ");
    document.getElementById("emptyResult").hidden=true;document.getElementById("catalogForm").hidden=false;
    showToast("AI catalog draft generated. Please review it.");
  }catch(err){showToast(err.message);voiceStatus.textContent="Check that the backend is running and GEMINI_API_KEY is configured.";}
  finally{btn.disabled=false;btn.textContent="✦ Generate smart catalog";}
});

document.getElementById("catalogForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const payload={title:document.getElementById("title").value,category:document.getElementById("category").value,description:document.getElementById("description").value,suggested_price:Number(document.getElementById("price").value),tags:document.getElementById("tags").value.split(",").map(x=>x.trim()).filter(Boolean)};
  // Local prototype save only. Connect this action to Firestore in the persistence phase.
  const drafts=JSON.parse(localStorage.getItem("craftconnect_drafts")||"[]");drafts.push({...payload,saved_at:new Date().toISOString()});localStorage.setItem("craftconnect_drafts",JSON.stringify(drafts));
  document.getElementById("saveStatus").textContent="Draft saved in this browser.";
  showToast("Catalog draft saved on this device.");
});
