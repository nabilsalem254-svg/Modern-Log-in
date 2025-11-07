// إنشاء شرائح ثابتة مع تأثير ضوء متحرك
function createStaticSegments() {
  const container = document.querySelector('.circle-segments');
  const numberOfSegments = 110; // زيادة عدد الشرائح أكثر
  const outerRadius = 345; // زيادة نصف القطر قليلاً
  const innerRadius = 315; // تقليل نصف القطر الداخلي
  
  // مسح الشرائح الحالية إذا وجدت
  container.innerHTML = '';
  
  // إنشاء عنصر تجميع للشرائح لتحسين الأداء
  const fragment = document.createDocumentFragment();
  
  // إنشاء الشرائح الثابتة
  for (let i = 0; i < numberOfSegments; i++) {
    const segment = document.createElement('div');
    segment.className = 'segment';
    
    const angle = (360 / numberOfSegments) * i;
    const radian = angle * (Math.PI / 180);
    
    // حساب إحداثيات الشريحة
    const startX = Math.cos(radian) * outerRadius;
    const startY = Math.sin(radian) * outerRadius;
    const endX = Math.cos(radian) * innerRadius;
    const endY = Math.sin(radian) * innerRadius;
    
    const length = Math.hypot(endX - startX, endY - startY);
    const segmentAngle = Math.atan2(endY - startY, endX - startX) * (180 / Math.PI);
    
    // تحسين الأداء باستخدام transform3d
    segment.style.cssText = `
      width: ${length}px;
      transform: 
        translate3d(-50%, -50%, 0)
        translate3d(${startX}px, ${startY}px, 0)
        rotate(${segmentAngle}deg);
      opacity: 0.6;
    `;
    
    fragment.appendChild(segment);
  }
  
  // إضافة جميع الشرائح دفعة واحدة
  container.appendChild(fragment);
  
  // إضافة عنصر الضوء المتحرك
  const lightBeam = document.createElement('div');
  lightBeam.className = 'light-beam';
  container.appendChild(lightBeam);
  
  // بدء تحريك الضوء بعد تأخير بسيط
  setTimeout(animateGlowSequence, 100);
}

// تأثير توهج دائري بسيط
function animateGlowSequence() {
  const segments = document.querySelectorAll('.segment');
  const totalSegments = segments.length;
  let currentIndex = 0;
  const segmentDuration = 30; // سرعة الحركة (أصغر = أسرع)
  let lastUpdate = 0;
  
  // دالة تحديث التوهج
  function updateGlow(timestamp) {
    if (!lastUpdate) lastUpdate = timestamp;
    
    // تحديث كل فترة زمنية محددة
    if (timestamp - lastUpdate > segmentDuration) {
      // إزالة التوهج من الشريحة السابقة
      segments[currentIndex].classList.remove('active');
      
      // الانتقال للشريحة التالية
      currentIndex = (currentIndex + 1) % totalSegments;
      
      // إضافة التوهج للشريحة الحالية
      segments[currentIndex].classList.add('active');
      
      // إضافة توهج خفيف للشرائح المجاورة
      const prev1 = (currentIndex - 1 + totalSegments) % totalSegments;
      const prev2 = (currentIndex - 2 + totalSegments) % totalSegments;
      const next1 = (currentIndex + 1) % totalSegments;
      const next2 = (currentIndex + 2) % totalSegments;
      
      segments[prev1].classList.add('glow-fade');
      segments[prev2].classList.add('glow-fade');
      segments[next1].classList.add('glow-fade');
      segments[next2].classList.add('glow-fade');
      
      // إزالة التوهج عن الشرائح البعيدة
      setTimeout(() => {
        segments[prev1].classList.remove('glow-fade');
        segments[prev2].classList.remove('glow-fade');
        segments[next1].classList.remove('glow-fade');
        segments[next2].classList.remove('glow-fade');
      }, segmentDuration * 2);
      
      lastUpdate = timestamp;
    }
    
    requestAnimationFrame(updateGlow);
  }
  
  // بدء التأثير
  requestAnimationFrame(updateGlow);
}

// إزالة عنصر الضوء المتحرك
function removeLightBeam() {
  const lightBeam = document.querySelector('.light-beam');
  if (lightBeam) {
    lightBeam.remove();
  }
}

// Function to validate name
function validateName(name) {
  // Must start with an uppercase letter (A-Z) followed by lowercase letters (a-z)
  // Allows spaces between words, length between 3 and 14 characters
  const nameRegex = /^[A-Z][a-z]*(?: [A-Z][a-z]*)*$/;
  
  if (!name) return { isValid: false, message: '' };
  
  if (name.length < 3) {
    return { 
      isValid: false, 
      message: 'Name must be at least 3 characters' 
    };
  }
  
  if (name.length > 14) {
    return { 
      isValid: false, 
      message: 'Name must not exceed 14 characters' 
    };
  }
  
  if (!nameRegex.test(name)) {
    return { 
      isValid: false, 
      message: 'Name must start with a capital letter followed by lowercase letters' 
    };
  }
  
  return { isValid: true, message: 'Name is valid' };
}

// Function to hide error message with animation
function hideErrorMessage(errorElement) {
  if (errorElement.timeoutId) {
    clearTimeout(errorElement.timeoutId);
  }
  
  errorElement.classList.add('hide');
  
  // Remove the element from the DOM after the animation completes
  setTimeout(() => {
    errorElement.style.display = 'none';
    errorElement.classList.remove('hide');
  }, 300);
}

// Function to show error message with auto-dismiss
function showErrorMessage(errorElement, message) {
  // Clear any existing timeout
  if (errorElement.timeoutId) {
    clearTimeout(errorElement.timeoutId);
  }
  
  // Update message and show
  errorElement.textContent = message;
  errorElement.style.display = 'block';
  
  // Trigger reflow to restart animation
  void errorElement.offsetWidth;
  
  // Set timeout to hide after 1 minute (60000ms)
  errorElement.timeoutId = setTimeout(() => {
    hideErrorMessage(errorElement);
  }, 60000);
}

// Function to update name validation
function updateNameValidation() {
  const nameInput = document.getElementById('name');
  const nameIcon = document.getElementById('name-icon');
  const errorElement = document.getElementById('name-error');
  const name = nameInput.value.trim();
  
  // Hide error message by default when typing
  if (document.activeElement === nameInput) {
    hideErrorMessage(errorElement);
  }
  
  // If input is empty, reset styles and return
  if (name === '') {
    nameInput.classList.remove('valid', 'invalid');
    nameIcon.className = 'validation-icon';
    hideErrorMessage(errorElement);
    return;
  }
  
  // Validate the name
  const validation = validateName(name);
  
  if (validation.isValid) {
    // Name is valid
    nameInput.classList.remove('invalid');
    nameInput.classList.add('valid');
    nameIcon.className = 'validation-icon valid';
    hideErrorMessage(errorElement);
  } else {
    // Name is invalid
    nameInput.classList.remove('valid');
    nameInput.classList.add('invalid');
    nameIcon.className = 'validation-icon invalid';
    
    // Show error message when leaving the field or trying to submit
    if (document.activeElement !== nameInput) {
      showErrorMessage(errorElement, validation.message);
    }
  }
}

// Handle form submission
function handleFormSubmit(event) {
  event.preventDefault();
  
  const nameInput = document.getElementById('name');
  const errorElement = document.getElementById('name-error');
  const name = nameInput.value.trim();
  
  // Validate the name
  const validation = validateName(name);
  
  if (!validation.isValid) {
    // Show error message and focus the field
    showErrorMessage(errorElement, validation.message || 'Please enter a valid name');
    nameInput.focus();
    return false;
  }
  
  // If we get here, the form is valid
  hideErrorMessage(errorElement);
  alert('Form submitted successfully!');
  return true;
}

// Initialize effects when the page loads
document.addEventListener('DOMContentLoaded', () => {
  createStaticSegments();
  removeLightBeam();
  
  // Add form submit event listener
  const loginForm = document.getElementById('login-form');
  const nameInput = document.getElementById('name');
  
  if (loginForm) {
    loginForm.addEventListener('submit', handleFormSubmit);
  }
  
  // Add real-time validation
  if (nameInput) {
    // Validate on input (as user types)
    nameInput.addEventListener('input', updateNameValidation);
    
    // Validate on blur (when user leaves the field)
    nameInput.addEventListener('blur', function() {
      updateNameValidation();
      // Show error message if invalid when leaving the field
      const name = nameInput.value.trim();
      if (name) {
        const validation = validateName(name);
        const errorElement = document.getElementById('name-error');
        if (!validation.isValid) {
          errorElement.textContent = validation.message;
          errorElement.style.display = 'block';
        } else {
          errorElement.style.display = 'none';
        }
      }
    });
    
    // Hide error message when focusing on the input
    nameInput.addEventListener('focus', function() {
      document.getElementById('name-error').style.display = 'none';
    });
  }
  
  // Start the animation after page loads
  setTimeout(() => {
    animateGlowSequence();
  }, 500);
});
