/**
 * Global Error Handler for Steklo Interior Website
 * Provides comprehensive error handling for common failure scenarios
 */

(function() {
    'use strict';

    /**
     * Initialize all error handlers when DOM is ready
     */
    function initErrorHandlers() {
        handleImageErrors();
        handleFormSubmissions();
        handleExternalScriptErrors();
        setupGlobalErrorHandler();
    }

    /**
     * Handle image loading errors with graceful fallbacks
     */
    function handleImageErrors() {
        // Select all images that don't already have error handlers
        const images = document.querySelectorAll('img:not([onerror])');

        images.forEach(function(img) {
            img.addEventListener('error', function() {
                console.warn('Failed to load image:', this.src);

                // Create placeholder with appropriate dimensions
                const width = this.width || 800;
                const height = this.height || 600;
                const alt = this.alt || 'Image not available';

                // Use a simple gray placeholder
                this.src = `https://placehold.co/${width}x${height}/e5e7eb/64748b?text=${encodeURIComponent(alt)}`;
                this.alt = alt + ' (failed to load)';

                // Add visual indicator
                this.style.border = '2px dashed #cbd5e1';
                this.style.opacity = '0.7';
            }, { once: true }); // Only handle error once
        });
    }

    /**
     * Handle form submission with validation and error handling
     */
    function handleFormSubmissions() {
        const forms = document.querySelectorAll('form');

        forms.forEach(function(form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();

                try {
                    // Get form inputs
                    const inputs = form.querySelectorAll('input[type="text"], input[type="tel"], input[type="email"]');
                    let isValid = true;
                    let errorMessages = [];

                    // Validate each input
                    inputs.forEach(function(input) {
                        // Remove previous error styling
                        input.style.border = '';

                        // Check if required fields are filled
                        if (input.value.trim() === '') {
                            isValid = false;
                            input.style.border = '2px solid #ef4444';
                            errorMessages.push(`Пожалуйста, заполните поле "${input.placeholder}"`);
                        }

                        // Validate phone number format
                        if (input.type === 'tel' && input.value.trim() !== '') {
                            const phoneRegex = /^[\d\s\+\-\(\)]+$/;
                            if (!phoneRegex.test(input.value)) {
                                isValid = false;
                                input.style.border = '2px solid #ef4444';
                                errorMessages.push('Неверный формат номера телефона');
                            }
                        }

                        // Validate email format
                        if (input.type === 'email' && input.value.trim() !== '') {
                            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                            if (!emailRegex.test(input.value)) {
                                isValid = false;
                                input.style.border = '2px solid #ef4444';
                                errorMessages.push('Неверный формат email');
                            }
                        }
                    });

                    if (!isValid) {
                        showNotification('Ошибка валидации', errorMessages.join('\n'), 'error');
                        return;
                    }

                    // Simulate form submission (replace with actual API call)
                    const submitButton = form.querySelector('button[type="submit"]');
                    const originalText = submitButton ? submitButton.textContent : '';

                    if (submitButton) {
                        submitButton.disabled = true;
                        submitButton.textContent = 'Отправка...';
                    }

                    // Simulate API call with timeout
                    setTimeout(function() {
                        try {
                            // In production, replace this with actual fetch/AJAX call
                            // Example:
                            // fetch('/api/submit-form', {
                            //     method: 'POST',
                            //     body: new FormData(form)
                            // }).then(response => { ... })

                            showNotification(
                                'Успешно отправлено!',
                                'Наш менеджер свяжется с вами в ближайшее время.',
                                'success'
                            );

                            // Reset form
                            form.reset();

                        } catch (error) {
                            console.error('Form submission error:', error);
                            showNotification(
                                'Ошибка отправки',
                                'Не удалось отправить форму. Пожалуйста, попробуйте позже или свяжитесь с нами по телефону.',
                                'error'
                            );
                        } finally {
                            if (submitButton) {
                                submitButton.disabled = false;
                                submitButton.textContent = originalText;
                            }
                        }
                    }, 1500);

                } catch (error) {
                    console.error('Form handling error:', error);
                    showNotification(
                        'Ошибка',
                        'Произошла непредвиденная ошибка. Пожалуйста, обновите страницу и попробуйте снова.',
                        'error'
                    );
                }
            });
        });
    }

    /**
     * Handle external script loading errors
     */
    function handleExternalScriptErrors() {
        // Monitor all script tags
        const scripts = document.querySelectorAll('script[src]');

        scripts.forEach(function(script) {
            script.addEventListener('error', function() {
                const src = this.src;
                console.error('Failed to load external script:', src);

                // Specific handling for critical scripts
                if (src.includes('tailwindcss')) {
                    console.warn('TailwindCSS failed to load - styles may not render correctly');
                    showNotification(
                        'Внимание',
                        'Некоторые стили могут отображаться некорректно. Попробуйте обновить страницу.',
                        'warning'
                    );
                } else if (src.includes('chatbase')) {
                    console.warn('Chatbase widget failed to load - chat functionality unavailable');
                    // Silent failure for non-critical widget
                } else if (src.includes('font-awesome')) {
                    console.warn('Font Awesome failed to load - icons may not display');
                }
            });
        });

        // Monitor link tags (CSS)
        const links = document.querySelectorAll('link[rel="stylesheet"]');

        links.forEach(function(link) {
            link.addEventListener('error', function() {
                console.error('Failed to load stylesheet:', this.href);

                if (this.href.includes('font-awesome')) {
                    console.warn('Font Awesome CSS failed to load - icons may not display correctly');
                }
            });
        });
    }

    /**
     * Setup global error handler for uncaught errors
     */
    function setupGlobalErrorHandler() {
        window.addEventListener('error', function(event) {
            // Don't show notification for every error, just log it
            console.error('Global error caught:', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error
            });

            // Only show user notification for critical errors
            if (event.error && event.error.stack) {
                // Log to external service in production
                // sendErrorToLoggingService(event.error);
            }
        });

        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', function(event) {
            console.error('Unhandled promise rejection:', event.reason);

            // Prevent default browser behavior
            event.preventDefault();

            // Log to external service in production
            // sendErrorToLoggingService(event.reason);
        });
    }

    /**
     * Show user-friendly notification
     * @param {string} title - Notification title
     * @param {string} message - Notification message
     * @param {string} type - Notification type: 'success', 'error', 'warning', 'info'
     */
    function showNotification(title, message, type) {
        // Check if notification already exists
        const existingNotification = document.getElementById('error-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const colors = {
            success: { bg: '#10b981', border: '#059669', icon: 'check-circle' },
            error: { bg: '#ef4444', border: '#dc2626', icon: 'exclamation-circle' },
            warning: { bg: '#f59e0b', border: '#d97706', icon: 'exclamation-triangle' },
            info: { bg: '#3b82f6', border: '#2563eb', icon: 'info-circle' }
        };

        const color = colors[type] || colors.info;

        const notification = document.createElement('div');
        notification.id = 'error-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border-left: 4px solid ${color.border};
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            z-index: 10000;
            max-width: 400px;
            animation: slideIn 0.3s ease-out;
        `;

        notification.innerHTML = `
            <style>
                @keyframes slideIn {
                    from { transform: translateX(400px); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(400px); opacity: 0; }
                }
            </style>
            <div style="display: flex; align-items: start; gap: 12px;">
                <i class="fa-solid fa-${color.icon}" style="color: ${color.bg}; font-size: 20px; margin-top: 2px;"></i>
                <div style="flex: 1;">
                    <div style="font-weight: bold; color: #1e293b; margin-bottom: 4px;">${title}</div>
                    <div style="color: #64748b; font-size: 14px; white-space: pre-line;">${message}</div>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 20px; padding: 0; margin-left: 8px;">×</button>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(function() {
            if (notification.parentElement) {
                notification.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(function() {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    /**
     * Enhanced chatbase initialization with error handling
     */
    function initChatbaseWithErrorHandling() {
        try {
            if (!window.chatbase || window.chatbase("getState") !== "initialized") {
                window.chatbase = function() {
                    if (!window.chatbase.q) {
                        window.chatbase.q = [];
                    }
                    window.chatbase.q.push(arguments);
                };

                window.chatbase = new Proxy(window.chatbase, {
                    get: function(target, prop) {
                        if (prop === "q") {
                            return target.q;
                        }
                        return function() {
                            return target(prop, ...arguments);
                        };
                    }
                });
            }

            const onLoad = function() {
                try {
                    const script = document.createElement("script");
                    script.src = "https://www.chatbase.co/embed.min.js";
                    script.id = "X-BZT7SVD9BZ6U9MYioBG";
                    script.setAttribute('domain', "www.chatbase.co");

                    // Add error handler for script loading
                    script.onerror = function() {
                        console.warn('Chatbase widget failed to load - chat functionality will be unavailable');
                        // Silent failure - not critical for site functionality
                    };

                    script.onload = function() {
                        console.log('Chatbase widget loaded successfully');
                    };

                    document.body.appendChild(script);
                } catch (error) {
                    console.error('Error loading chatbase script:', error);
                }
            };

            if (document.readyState === "complete") {
                onLoad();
            } else {
                window.addEventListener("load", onLoad);
            }
        } catch (error) {
            console.error('Error initializing chatbase:', error);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initErrorHandlers);
    } else {
        initErrorHandlers();
    }

    // Export functions for use in inline scripts if needed
    window.StekloErrorHandler = {
        showNotification: showNotification,
        initChatbase: initChatbaseWithErrorHandling
    };

})();
