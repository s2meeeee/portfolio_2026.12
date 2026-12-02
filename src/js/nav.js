let lastScrollY = window.scrollY;
const navbar = document.getElementById("nav");

window.addEventListener("scroll", () => {
  const currentScrollY = window.scrollY;

  if (currentScrollY < lastScrollY) {
    navbar.classList.add("hidden");
  } else {
    navbar.classList.remove("hidden");
  }

  lastScrollY = currentScrollY;
});

// const navItem = document.getElementsByClassName("nav__link");

// navItem.addEventListener(){
//     if(){

//     }
// }
