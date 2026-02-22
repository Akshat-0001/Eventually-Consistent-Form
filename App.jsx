import { useState } from 'react';

function App() {
  const [email, setEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('idle');
  const [retryCount, setRetryCount] = useState(0);
  const [submittedData, setSubmittedData] = useState(null);

  const mockApi = (data) => {
    return new Promise((resolve, reject) => {
      const outcomes = [
        () => resolve({ success: true, data }),
        () => reject({ code: 503 }),
        () => setTimeout(() => resolve({ success: true, data }), 5000 + Math.random() * 5000)
      ];
      outcomes[Math.floor(Math.random() * outcomes.length)]();
    });
  };

  const submitWithRetry = async (data, attempt = 0) => {
    console.log('Submitting:', data, 'Attempt:', attempt);
    try {
      await mockApi(data);
      setStatus('success');
      setSubmittedData(data);
      setRetryCount(0);
    } catch (error) {
      if (error.code === 503 && attempt < 3) {
        setRetryCount(attempt + 1);
        setStatus('retrying');
        await new Promise(res => setTimeout(res, 1000));
        await submitWithRetry(data, attempt + 1);
      } else {
        setStatus('failed');
        setRetryCount(0);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status === 'pending' || status === 'retrying') return;

    setStatus('pending');
    setRetryCount(0);
    setSubmittedData(null);
    submitWithRetry({ email, amount });
  };

  const isSubmitting = status === 'pending' || status === 'retrying';

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h1>Eventually Consistent Form</h1>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <label>
            Email:
            <br />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
              style={{ width: '100%', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Amount:
            <br />
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              required
              disabled={isSubmitting}
              style={{ width: '100%', padding: '5px' }}
            />
          </label>
        </div>

        <button type="submit" disabled={isSubmitting} style={{ padding: '10px 20px' }}>
          Submit
        </button>
      </form>

      <div style={{ marginTop: '20px' }}>
        {status === 'pending' && <p>Pending...</p>}
        {status === 'retrying' && <p>Retrying ({retryCount}/3)...</p>}
        {status === 'success' && submittedData && (
          <div style={{ color: 'green' }}>
            <p>Success!</p>
            <p>Email: {submittedData.email}</p>
            <p>Amount: {submittedData.amount}</p>
          </div>
        )}
        {status === 'failed' && <p style={{ color: 'red' }}>Failed after 3 retries. Please try again.</p>}
      </div>
    </div>
  );
}

export default App;
