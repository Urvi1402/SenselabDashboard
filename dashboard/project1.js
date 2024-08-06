
// project1.js
class Widget {
    constructor(id, data) {
      this.id = id;
      this.data = data;
    }
  
    render() {
      const widgetElement = document.getElementById(this.id);
      const imageHtml = this.data.image ? `<img src="${this.data.image}" alt="${this.data.title}">` : '';
      widgetElement.innerHTML = `
        ${imageHtml}
        <h3>${this.data.title}</h3>
        <div class="widget-menu" data-widget-id="${this.id}">
          <i class="fas fa-ellipsis-v"></i>
          <div class="widget-options">
            <div class="widget-option" data-option="realTime">Real Time</div>
            <div class="widget-option" data-option="offline">Offline</div>
          </div>
        </div>
      `;

      const widgetMenu = widgetElement.querySelector('.widget-menu');
      const widgetOptions = widgetElement.querySelector('.widget-options');
  
      widgetMenu.addEventListener('click', () => {
        widgetOptions.classList.toggle('show');
      });
  
      const offlineOption = widgetElement.querySelector('[data-option="offline"]');
      offlineOption.addEventListener('click', () => {
        const redirectPath = this.data.redirectPath;
        if (redirectPath) {
          window.location.href = redirectPath;
        }
      });
    }
  }
  
  const widgetData = [
    {
      id: 'widget1',
      data: {
        title: 'Heart Rate',
        image: 'first.png',
        // redirectPath: 'file:///home/urvi/Desktop/Web_Project/Project/GSR_HR/index.html'
        redirectPath: '/GSR_HR/index.html'
      }
    },
    {
      id: 'widget2',
      data: {
        title: 'Accelerometer',
        image: 'second.png',
        redirectPath: '/acc/index.html'
      }
    }
  ];
  
  widgetData.forEach(({ id, data }) => {
    const widget = new Widget(id, data);
    widget.render();
  });
