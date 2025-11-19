// Insurance verification data (simulated database)
const insuranceData = {
    '12345678': {
        status: 'active',
        name: 'أحمد محمد العلي',
        expiryDate: '2025-12-31',
        policyNumber: 'POL-2024-001',
        insuranceType: 'تأمين طبي شامل',
        coverage: 'مستشفى وعيادة'
    },
    '44556677': {
        status: 'expired',
        name: 'فاطمة أحمد السعد',
        expiryDate: '2024-01-15',
        policyNumber: 'POL-2023-089',
        insuranceType: 'تأمين طبي أساسي',
        coverage: 'مستشفى فقط'
    },
    '99999999': {
        status: 'not-found',
        name: null,
        expiryDate: null,
        policyNumber: null,
        insuranceType: null,
        coverage: null
    }
};

// DOM elements
const modal = document.getElementById('resultModal');
const insuranceInput = document.getElementById('insuranceNumber');
const resultContent = document.getElementById('resultContent');

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Focus on input when page loads
    insuranceInput.focus();
    
    // Allow Enter key to trigger check
    insuranceInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkInsurance();
        }
    });
    
    // Validate input to only allow numbers and limit to 8 digits
    insuranceInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
        if (value.length > 8) {
            value = value.substring(0, 8);
        }
        e.target.value = value;
    });
});

// Main insurance check function
function checkInsurance() {
    const insuranceNumber = insuranceInput.value.trim();
    
    if (!insuranceNumber) {
        showAlert('يرجى إدخال رقم التأمين', 'warning');
        return;
    }
    
    if (insuranceNumber.length !== 8) {
        showAlert('رقم التأمين يجب أن يكون 8 أرقام', 'warning');
        return;
    }
    
    // Show loading animation
    showLoading('جاري التحقق من رقم التأمين...');
    
    // Simulate API call delay
    setTimeout(() => {
        const result = getInsuranceResult(insuranceNumber);
        displayResult(result);
    }, 1500);
}

// Get insurance result from simulated database
function getInsuranceResult(insuranceNumber) {
    if (insuranceData[insuranceNumber]) {
        return {
            found: true,
            data: insuranceData[insuranceNumber]
        };
    } else {
        return {
            found: false,
            data: insuranceData['99999999']
        };
    }
}

// Display result in modal
function displayResult(result) {
    hideLoading();
    
    const { found, data } = result;
    const status = data.status;
    
    let statusText = '';
    let statusIcon = '';
    let statusColor = '';
    
    switch (status) {
        case 'active':
            statusText = 'التأمين مفعل';
            statusIcon = '✅';
            statusColor = 'active';
            break;
        case 'expired':
            statusText = 'التأمين منتهي الصلاحية';
            statusIcon = '⚠️';
            statusColor = 'expired';
            break;
        case 'not-found':
            statusText = 'رقم التأمين غير موجود';
            statusIcon = '❌';
            statusColor = 'not-found';
            break;
    }
    
    let detailsHTML = '';
    
    if (status === 'active' || status === 'expired') {
        detailsHTML = `
            <div class="result-details">
                <p><strong>اسم المؤمن:</strong> ${data.name}</p>
                <p><strong>رقم الوثيقة:</strong> ${data.policyNumber}</p>
                <p><strong>نوع التأمين:</strong> ${data.insuranceType}</p>
                <p><strong>نطاق التغطية:</strong> ${data.coverage}</p>
                <p><strong>تاريخ الانتهاء:</strong> ${formatDate(data.expiryDate)}</p>
                <p><strong>رقم التأمين:</strong> ${insuranceInput.value}</p>
            </div>
        `;
    } else {
        detailsHTML = `
            <div class="result-details">
                <p>لم يتم العثور على تأمين مرتبط بهذا الرقم.</p>
                <p>يرجى التأكد من صحة الرقم المرغوب والتحقق مرة أخرى.</p>
            </div>
        `;
    }
    
    resultContent.innerHTML = `
        <div class="result-display">
            <div class="result-status ${statusColor}">
                <span style="margin-left: 10px; font-size: 1.5rem;">${statusIcon}</span>
                ${statusText}
            </div>
            ${detailsHTML}
        </div>
    `;
    
    // Show modal with animation
    modal.style.display = 'flex';
    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
}

// Close modal function
function closeModal() {
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
    
    setTimeout(() => {
        modal.style.display = 'none';
        insuranceInput.focus();
    }, 300);
}

// Fill test number in input
function fillNumber(number) {
    insuranceInput.value = number;
    insuranceInput.focus();
    
    // Add a small visual feedback
    insuranceInput.style.transform = 'scale(1.02)';
    setTimeout(() => {
        insuranceInput.style.transform = 'scale(1)';
    }, 200);
}

// Show loading animation
function showLoading(message) {
    resultContent.innerHTML = `
        <div class="loading-display">
            <div class="loading-spinner">
                <div class="animate-spin text-6xl">⚙️</div>
            </div>
            <p>${message}</p>
        </div>
    `;
    
    // Show modal with animation
    modal.style.display = 'flex';
    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
}

// Hide loading
function hideLoading() {
    // Loading will be replaced by actual result
}

// Show alert message
function showAlert(message, type) {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <span>${type === 'warning' ? '⚠️' : 'ℹ️'}</span>
        ${message}
    `;
    
    // Add to page
    document.body.appendChild(alert);
    
    // Remove after 3 seconds
    setTimeout(() => {
        alert.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (document.body.contains(alert)) {
                document.body.removeChild(alert);
            }
        }, 300);
    }, 3000);
}

// Format date to Arabic format
function formatDate(dateString) {
    const date = new Date(dateString);
    const arabicMonths = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    
    const day = date.getDate();
    const month = arabicMonths[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ${month} ${year}`;
}

// Close modal when clicking outside
modal.addEventListener('click', function(event) {
    if (event.target === modal) {
        closeModal();
    }
});

// Add animation styles for alerts
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(additionalStyles);

// Add smooth focus transition for input
insuranceInput.addEventListener('focus', function() {
    this.style.transform = 'scale(1.02)';
    this.style.transition = 'all 0.3s ease';
});

insuranceInput.addEventListener('blur', function() {
    this.style.transform = 'scale(1)';
});

// Add hover effects for test items
document.addEventListener('DOMContentLoaded', function() {
    const testItems = document.querySelectorAll('.test-item');
    testItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px) scale(1.05)';
            this.style.boxShadow = '0 15px 30px rgba(0,0,0,0.2)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
        });
    });
});

// Add click effect for check button
document.addEventListener('DOMContentLoaded', function() {
    const checkButton = document.querySelector('button[onclick="checkInsurance()"]');
    if (checkButton) {
        checkButton.addEventListener('mousedown', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        checkButton.addEventListener('mouseup', function() {
            this.style.transform = 'scale(1.05)';
        });
        
        checkButton.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    }
});

// Add random floating animation to background elements
document.addEventListener('DOMContentLoaded', function() {
    const floatingElements = document.querySelectorAll('.absolute');
    floatingElements.forEach((element, index) => {
        const randomDelay = Math.random() * 5;
        element.style.animationDelay = `${randomDelay}s`;
    });
});

// Add some interactive effects
document.addEventListener('DOMContentLoaded', function() {
    // Add sparkle effect to the OMEGA logo
    const omegaLogo = document.querySelector('.text-6xl');
    if (omegaLogo) {
        omegaLogo.addEventListener('mouseenter', function() {
            this.style.textShadow = '0 0 20px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.6)';
            this.style.transform = 'scale(1.1) rotate(2deg)';
        });
        
        omegaLogo.addEventListener('mouseleave', function() {
            this.style.textShadow = '0 0 20px rgba(0,0,0,0.5)';
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    }
    
    // Add pulse effect to language selector
    const langSelector = document.querySelector('.flex.items-center.gap-3');
    if (langSelector) {
        langSelector.addEventListener('mouseenter', function() {
            this.style.backgroundColor = 'rgba(255,255,255,0.3)';
        });
        
        langSelector.addEventListener('mouseleave', function() {
            this.style.backgroundColor = 'rgba(255,255,255,0.1)';
        });
    }
});