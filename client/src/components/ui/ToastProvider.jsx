
import React from 'react';
import { Toaster } from 'sonner';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      theme="system"
      richColors={false}
      closeButton={false}
      expand={false}
      visibleToasts={3}
      duration={3500}
      gap={12}
      offset={22}
      toastOptions={{
        className: 'exam-toast',
        duration: 3500,
        classNames: {
          title: 'exam-toast-title',
          description: 'exam-toast-description',
        },
      }}
    />
  );
}
