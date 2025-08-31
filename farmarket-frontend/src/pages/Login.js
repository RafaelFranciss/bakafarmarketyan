import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { loginUser } from '../api';
import '../styles/Login.css';

const Login = ({ setUser }) => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await loginUser(identifier, password);

      // SAVE TOKEN
      if (data.token) localStorage.setItem('accessToken', data.token);

      // SAVE USER INFO
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
      }

      Swal.fire({
        icon: 'success',
        title: 'Login Successful!',
        showConfirmButton: false,
        timer: 1200,
      });

      // REDIRECT TO MARKETPLACE AFTER SUCCESSFUL LOGIN
      navigate('/marketplace');

    } catch (err) {
      Swal.fire(
        'Login Failed',
        err?.error || err?.message || 'Invalid credentials!',
        'error'
      );
    }
  };

  return (
    <div className='login-container'>
      <div className='login-left'>
        <h1>Welcome Back!</h1>
        <p>Access your account and connect with local farmers.</p>
      </div>

      <div className='login-right'>
        <h2>Login</h2>
        <form className='login-form' onSubmit={handleSubmit}>
          <input
            type='text'
            placeholder='Email or Contact Number'
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <input
            type='password'
            placeholder='Password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type='submit' className='filled-btn'>
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
