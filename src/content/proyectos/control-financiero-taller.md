---
title: 'Control financiero para un taller de carpintería metálica'
summary: 'Libro de Excel de 9 hojas generado con Python para llevar facturación, IVA y resumen anual de un negocio familiar, compatible con LibreOffice.'
titleEn: 'Financial control workbook for a metalwork shop'
summaryEn: 'A 9-sheet Excel workbook generated with Python to track invoicing, VAT and the annual summary of a family business, LibreOffice-compatible.'
code: P-02
year: '2026'
status: Terminado
role: Diseño y desarrollo
tools: [Python, openpyxl, Excel, LibreOffice]
tags: [automatización, gestión]
metrics:
  - { k: 'Hojas', v: '9' }
  - { k: 'Compatibilidad', v: 'Excel + LibreOffice' }
featured: true
order: 2
---

## El problema

Un taller pequeño necesita saber qué factura, cuánto IVA debe liquidar y cómo va el año, sin pagar un software de gestión ni depender de una conexión.

## Qué he hecho

- Un libro de **9 hojas** con tablas estructuradas: panel de control, facturación, seguimiento del IVA y resumen anual.
- Generado por código con **Python y openpyxl**, de forma que se puede reconstruir y ampliar sin errores manuales.
- Fórmulas elegidas a propósito (SUMAR.SI.CONJUNTO, CONTAR.SI.CONJUNTO, SUMAPRODUCTO) y **sin matrices dinámicas**, para que funcione igual en Excel y en LibreOffice.

## Siguiente paso

Este libro es la base de un ERP y una aplicación de presupuestos que funcionen sin internet.
