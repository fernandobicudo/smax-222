// ==UserScript==
// @name         Aplicar Lista de Municípios (Correção Botão Sempre Visível)
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Marca os checkboxes no site usando a lista coletada anteriormente
// @match        https://eproc1g.tjsp.jus.br/eproc/*
// @grant        GM_getValue
// ==/UserScript==

(function () {
    'use strict';

    // --- Cria botão ---
    const btn = document.createElement("button");
    btn.textContent = "Marcar Municípios";
    btn.style.position = "fixed";
    btn.style.top = "20px";
    btn.style.right = "20px";
    btn.style.zIndex = "999999";
    btn.style.padding = "10px";
    btn.style.background = "#007bff";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "5px";
    btn.style.cursor = "pointer";
    btn.style.fontSize = "14px";

    btn.onclick = function () {

        const municipios = GM_getValue("listaMunicipios", []);

        if (!Array.isArray(municipios) || municipios.length === 0) {
            alert("Nenhuma lista encontrada. Rode primeiro o coletor.");
            return;
        }

        let marcados = 0;

        municipios.forEach(nome => {
            const chk = document.querySelector(`input.infraCheckbox[value*="${nome}"]`);
            if (chk) {
                chk.checked = true;
                chk.dispatchEvent(new Event("change", { bubbles: true }));
                marcados++;
            }
        });

        alert(`Municípios marcados: ${marcados}`);
    };

    document.body.appendChild(btn);
})();
