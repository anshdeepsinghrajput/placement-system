const axios = require('axios');
const testLogin = async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/auth/login', {
      id: 'admin',
      password: 'Password1!',
      loginType: 'tnp'
    });
    console.log("Success:", res.data);
  } catch (err) {
    console.error("Error:", err.response ? err.response.data : err.message);
  }
};
testLogin();
