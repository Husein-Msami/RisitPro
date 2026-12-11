window.initMobileMenu(); // Huwasha menyu ya pembeni kwenye simu.

const productSearch = document.getElementById("product-search"); // Hupata kisanduku cha kuandika bidhaa ya kutafuta.
const productSearchButton = document.getElementById("product-search-button"); // Hupata kitufe cha Search.
const productTableBody = document.querySelector(".data-table-card .invoice-table tbody"); // Hupata sehemu ya jedwali yenye mistari ya bidhaa.

if (productSearch && productSearchButton && productTableBody) { // Huendelea tu ikiwa vitu hivi vyote vipo kwenye ukurasa.
  const productRows = Array.from(productTableBody.rows); // Huhifadhi mistari ya bidhaa ili tusichuje mstari wa ujumbe.
  const emptyRow = document.createElement("tr"); // Hutengeneza mstari wa kuonyesha ujumbe kama hakuna bidhaa.
  const emptyCell = document.createElement("td"); // Hutengeneza kisanduku cha kuweka ujumbe ndani ya mstari huo.
  emptyCell.colSpan = 5; // Hufanya kisanduku kichukue upana wa safu zote tano za jedwali.
  emptyCell.textContent = "No products match your search."; // Huweka ujumbe unaoonekana bidhaa zisipopatikana.
  emptyRow.hidden = true; // Huficha ujumbe mwanzoni; utaonekana tu pasipo bidhaa zinazolingana.
  emptyRow.appendChild(emptyCell); // Huweka kisanduku cha ujumbe ndani ya mstari wake.
  productTableBody.appendChild(emptyRow); // Huongeza mstari wa ujumbe mwishoni mwa jedwali.

  function filterProducts() { // Hutengeneza kazi ya kuchuja bidhaa kulingana na maneno ya utafutaji.
    const query = String(productSearch.value || "").trim().toLocaleLowerCase(); // Husoma utafutaji, huondoa nafasi za pembeni na kubadili herufi kuwa ndogo.
    let visibleProducts = 0; // Huanza kuhesabu bidhaa zinazolingana kutoka sifuri.

    productRows.forEach((row) => { // Hupitia kila mstari wa bidhaa mmoja baada ya mwingine.
      const matches = row.textContent.toLocaleLowerCase().includes(query); // Hukagua kama maandishi ya mstari yana neno lililotafutwa.
      row.hidden = !matches; // Huonyesha mstari unaolingana na kuficha usiolingana; ! humaanisha kinyume.
      if (matches) visibleProducts += 1; // Huongeza kihesabu kwa moja kila bidhaa inapolingana.
    });

    emptyRow.hidden = visibleProducts > 0; // Huficha ujumbe kama kuna bidhaa; huonyesha ujumbe kama hakuna.
  }

  productSearch.addEventListener("input", filterProducts); // Huchuja bidhaa papo hapo kila maandishi yanapobadilika.
  productSearchButton.addEventListener("click", filterProducts); // Huendesha utafutaji mtumiaji anapobofya Search.
  productSearch.addEventListener("keydown", (event) => { // Husikiliza kitufe kinachobonyezwa ndani ya kisanduku cha utafutaji.
    if (event.key === "Enter") { // Hukagua kama kitufe kilichobonyezwa ni Enter.
      event.preventDefault(); // Huzuia Enter kuwasilisha form au ku-refresh ukurasa.
      filterProducts(); // Huchuja bidhaa, sawa na kubofya Search.
    }
  });
  
}
