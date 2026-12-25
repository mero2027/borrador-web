// Filtro de cada curso. Sale del material que hay: un curso que no está acá no pregunta nada y se abre directo.
// Puede ser por edad, por género o por lo que sea. Cada opción "v" usa estos archivos:
//   manuales/<curso>-<v>.pdf  y  .jpg (la tapa)     cursos/<curso>-<v>.js (el texto de ese manual)
// "general" usa los mismos archivos sin el "-<v>". Si no hay uno general, se borra ese renglón.
window.FILTROS = {
  liderazgo: {
    pregunta: "¿Qué edad tenés?",
    titulo: "Un manual para cada edad",
    cambiar: "Cambiar la edad",
    opciones: [
      { v: "menores-20", t: "Menores de 20" },
      { v: "20-40", t: "20 a 40" },
      { v: "40-60", t: "40 a 60" },
      { v: "60-80", t: "60 a 80" }
    ],
    general: { v: "", t: "General", boton: "Prefiero no decirlo" }
  },
  teologia: {
    pregunta: "¿Qué edad tenés?",
    titulo: "Un manual para cada edad",
    cambiar: "Cambiar la edad",
    opciones: [
      { v: "hasta-30", t: "Hasta 30" },
      { v: "31-50", t: "31 a 50" },
      { v: "mas-50", t: "Más de 50" }
    ]
  }
};
