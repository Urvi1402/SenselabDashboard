// // script.js
// class Widget {
//     constructor(id, data, redirectPath = '') {
//       this.id = id;
//       this.data = data;
//       this.redirectPath = redirectPath;
//     }
  
//     render() {
//         const widgetElement = document.getElementById(this.id);
//         const imageHtml = this.data.image ? `<img src="${this.data.image}" alt="${this.data.title}">` : '';
//         widgetElement.innerHTML = `${imageHtml}<h3>${this.data.title}</h3><p>${this.data.content}</p>`;
//         if (this.redirectPath) {
//           widgetElement.style.cursor = 'pointer';
//           widgetElement.addEventListener('click', () => {
//             console.log(`Redirecting to ${this.redirectPath}`);
//             window.location.href = this.redirectPath;
//           });
//         }
//       }
      
// }

// const widgetData = [
//     { id: 'widget1', data: { title: 'Heart Rate', content: ' ', image: 'first.png' }, redirectPath: 'file:///home/urvi/Desktop/Web_Project/Project/GSR_HR/index.html' },
//     { id: 'widget2', data: { title: 'Accelerometer', content: ' ', image: 'second.png' }, redirectPath: 'file:///home/urvi/Desktop/Web_Project/Project/acc/index.html' },
//   ];
  

// widgetData.forEach(({ id, data, redirectPath }) => {
//   const widget = new Widget(id, data, redirectPath);
//   widget.render();
// });


//draft 1
// script.js
class Widget {
  constructor(id, data, redirectPath = '') {
    this.id = id;
    this.data = data;
    this.redirectPath = redirectPath;
  }

  render() {
    const widgetElement = document.getElementById(this.id);
    const imageHtml = this.data.image ? `<img src="${this.data.image}" alt="${this.data.title}">` : '';
    widgetElement.innerHTML = `${imageHtml}<h3>${this.data.title}</h3>`;

    if (this.redirectPath) {
      widgetElement.style.cursor = 'pointer';
      widgetElement.addEventListener('click', () => {
        console.log(`Redirecting to ${this.redirectPath}`);
        window.location.href = this.redirectPath;
      });
    }
  }
}

const widgetData = [
  {
    id: 'project1',
    data: {
      title: 'Project 1',
      image: 'first.png'
    },
    redirectPath: 'project1.html'
  },
  // Add more project data as needed
];

widgetData.forEach(({ id, data, redirectPath }) => {
  const widget = new Widget(id, data, redirectPath);
  widget.render();
});