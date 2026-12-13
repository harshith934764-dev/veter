(() => {
  const pages = [
    ["Home","/"],["Jobs in India","jobs"],["VETER AI","veter-ai"],["Create a photo","veter-ai.html#photo"],["Build an app","veter-ai.html#build"],
    ["Code assistant","veter-ai.html#complex"],["VETER Language","veter-programming-language"],["VETER OS","veteros"],
    ["Games","play"],["Social","social"],["Downloads","downloads"],["Documentation","docs"],["Learn","learn"],
    ["Language reference","reference"],["Technical guide","technical-guide"],["Developers","developers"],["Packages","packages"],
    ["Community","community"],["Studio","studio"],["Roadmap","roadmap"],["What's new","changelog"],["Showcase","showcase"],
    ["Cricket • Six Chase","match.html#cricket"],["Football • Corner Kings","match.html#football"],["IPL 2027","ipl27/index"],
    ["Arcade 1000","arcade1000/index"],["2D Worlds","worlds/index"],["Classic","classic"],["About","about"],["Support","support"],
    ["FAQ","faq"],["Contact","contact"],["Privacy","privacy"],["Terms","terms"]
  ];
  const modal = document.createElement("dialog");
  modal.id = "v-directory";
  modal.setAttribute("aria-label","Search VETER");
  modal.innerHTML = '<div><input type="search" autofocus aria-label="Search pages" placeholder="Search apps, games and guides…"><button type="button" aria-label="Close search">×</button></div><section aria-live="polite"></section>';
  document.body.append(modal);
  const field = modal.querySelector("input"), results = modal.querySelector("section");
  function filter(){
    results.replaceChildren();
    for(const [label,path] of pages){
      if(!label.toLowerCase().includes(field.value.trim().toLowerCase())) continue;
      const link = document.createElement("a");
      link.href = path === "/" ? path : "/" + path + (path.includes("#") ? "" : ".html");
      link.textContent = label;
      results.append(link);
    }
    if(!results.children.length) results.textContent = "No matches. Try AI, games or docs.";
  }
  function open(){
    field.value = "";
    filter();
    modal.showModal();
    results.scrollTop = 0;
    field.focus();
  }
  document.querySelectorAll("[data-directory]").forEach(button=>button.addEventListener("click",open));
  field.oninput = filter;
  field.onkeydown = e => {if(e.key==="Enter" && !e.isComposing) results.querySelector("a")?.click()};
  modal.onclick = e => {if(e.target===modal || e.target.closest("button,a")) modal.close()};
  document.addEventListener("keydown",e=>{
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="k"){
      e.preventDefault();
      if(!modal.open) open();
    }
  });
})();
