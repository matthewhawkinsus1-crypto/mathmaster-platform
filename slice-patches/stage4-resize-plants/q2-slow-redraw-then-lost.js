// Q2: a slow redraw (450 ms) after every turn that ends with the student's work lost.
window.addEventListener('resize', () => __plant.redraw(450, () => __plant.lose()));
