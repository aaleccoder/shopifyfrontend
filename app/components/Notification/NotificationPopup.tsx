import React from 'react';
import {Link} from '@remix-run/react';
import {useNotification} from './NotificationContext';

// Basic styling (consider moving to a CSS file)
const popupStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: '20px',
  right: '20px',
  backgroundColor: '#333',
  color: 'white',
  padding: '15px 20px',
  borderRadius: '5px',
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '10px',
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: '#555',
  color: 'white',
  border: 'none',
  padding: '8px 15px',
  borderRadius: '3px',
  cursor: 'pointer',
  textDecoration: 'none',
  textAlign: 'center',
  display: 'inline-block',
  marginTop: '5px',
};

const closeButtonStyle: React.CSSProperties = {
    position: 'absolute',
    top: '5px',
    right: '10px',
    background: 'none',
    border: 'none',
    color: 'white',
    fontSize: '1.2em',
    cursor: 'pointer',
};

export const NotificationPopup: React.FC = () => {
  const {notification, hideNotification} = useNotification();

  if (!notification) {
    return null;
  }

  const {message, productName, quantity, price} = notification;

  return (
    <div style={popupStyle}>
        <button style={closeButtonStyle} onClick={hideNotification}>&times;</button>
        <p>{message}</p>
        <p>
            <strong>{productName}</strong> (Qty: {quantity}) - {price}
        </p>
        <Link to="/cart" style={buttonStyle} onClick={hideNotification}> 
            View Cart / Checkout
        </Link>
    </div>
  );
}; 