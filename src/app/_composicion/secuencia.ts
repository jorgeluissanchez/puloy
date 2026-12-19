const CLAVE = "puloy-secuencia-vista"

/**
 * Antes de pintar: la secuencia de entrada (la pantalla que se arma) solo corre la primera vez de la sesión,
 * nunca con menos movimiento pedido ni en pruebas automáticas. Tocar o escribir la termina al instante.
 */
export const scriptSecuencia = `try{var d=document.documentElement;if(sessionStorage.getItem("${CLAVE}")||matchMedia("(prefers-reduced-motion: reduce)").matches||navigator.webdriver){d.setAttribute("data-sin-secuencia","")}else{sessionStorage.setItem("${CLAVE}","1");var f=function(){d.setAttribute("data-sin-secuencia","")};addEventListener("pointerdown",f,{once:true});addEventListener("keydown",f,{once:true})}}catch(e){}`
