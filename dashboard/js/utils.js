// /dashboard/js/utils.js

/**
 * Toggles the visibility of an element by adding/removing the 'hidden' class.
 * @param {HTMLElement} element
 * @param {boolean} forceShow - If true, removes 'hidden'. If false, adds 'hidden'. If null, toggles.
 */
export function toggleVisibility(element, forceShow = null) {
    if (forceShow === null) {
        element.classList.toggle('hidden');
    } else if (forceShow) {
        element.classList.remove('hidden');
    } else {
        element.classList.add('hidden');
    }
    console.log(`Element visibility toggled: ${element.id || element.className}, Hidden: ${element.classList.contains('hidden')}`);
}

/**
 * Clears all child elements from a parent element.
 * @param {HTMLElement} parent
 */
export function clearElement(parent) {
    parent.innerHTML = '';
}
/**
 * Toggles the 'no-scroll' class on the body element.
 * @param {boolean} shouldDisable
 */
export function toggleBodyScroll(shouldDisable) {
    if (shouldDisable) {
        document.body.classList.add('no-scroll');
    } else {
        document.body.classList.remove('no-scroll');
    }
}
/**
 * Displays an alert with the given message.
 * @param {string} message
 */
export function showAlert(message) {
    alert(message);
}

/**
 * Creates a DOM element with specified attributes and children.
 * @param {string} tag - The HTML tag name.
 * @param {Object} attributes - Key-value pairs of attributes.
 * @param  {...any} children - Child nodes or text.
 * @returns {HTMLElement}
 */
export function createElement(tag, attributes = {}, ...children) {
    const element = document.createElement(tag);
    for (const attr in attributes) {
        if (attr === 'className') {
            element.className = attributes[attr];
        } else if (attr === 'innerHTML') {
            element.innerHTML = attributes[attr];
        } else {
            element.setAttribute(attr, attributes[attr]);
        }
    }
    children.forEach(child => {
        if (typeof child === 'string') {
            element.appendChild(document.createTextNode(child));
        } else if (child instanceof HTMLElement) {
            element.appendChild(child);
        }
    });
    return element;
}

/**
 * Extracts the 'H:MM:SS' portion from a given time string.
 * Handles formats with single or double-digit hours.
 * @param {string} timeStr
 * @returns {string} - 'H:MM:SS' or '00:00:00' if extraction fails.
 */
export function extractTime(timeStr) {
    const timeMatch = timeStr.match(/(\d{1,2}:\d{2}:\d{2})/);
    if (timeMatch) {
        return timeMatch[1];
    }
    console.warn(`Could not extract time from string: ${timeStr}`);
    return '00:00:00';
}

/**
 * Redirects the user to the appropriate IP address based on sensor name.
 * @param {string} sensorName
 */
export function redirectToSensorIP(sensorName) {
    if (sensorName === 'Heart Rate') {
        window.open('http://192.168.228.20', '_blank'); // Redirect to Heart Rate IP
    } else if (sensorName === 'Accelerometer') {
        window.open('http://192.168.228.21', '_blank'); // Redirect to Accelerometer IP
    } else if (sensorName === 'Position Locator') {
        window.open('position_locator.html', '_blank'); // Open your HTML file
    }else if (sensorName === 'Image Sensor') {
        window.open('image_sensor.html', '_blank'); // Redirect to image sensor HTML
    } else if (sensorName === 'Video') {
        window.open('video_sensor.html', '_blank');   // Redirect to video sensor HTML
    }  else if (sensorName === 'Letter Detector') {
        window.open('http://192.168.1.100', '_blank'); // Replace with actual IP later
    } else {
        console.warn(`Unknown sensor type: ${sensorName}`);
        showAlert(`Unknown sensor type: ${sensorName}`);
    }
}

/**
 * Forces a reflow on the given element.
 * @param {HTMLElement} element
 */
export function forceReflow(element) {
    element.style.display = 'none';
    element.offsetHeight; // Trigger reflow
    element.style.display = 'block';
}
