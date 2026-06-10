const { io } = require('socket.io-client');

const socket = io('http://localhost:5000');

console.log('⏳ Connecting to CogniLearn WebSockets server at http://localhost:5000...');

socket.on('connect', () => {
  console.log('✅ Connected to WebSockets server!');
  
  // Start session
  console.log('➡️ Emitting session_start...');
  socket.emit('session_start', { userId: 'test_student_123' });

  // Simulate tab switches to trigger focus game
  let count = 0;
  const interval = setInterval(() => {
    count++;
    console.log(`➡️ Emitting tab_switch #${count}...`);
    socket.emit('telemetry_event', {
      eventType: 'tab_switch',
      metadata: { timestamp: new Date() }
    });

    if (count === 3) {
      clearInterval(interval);
    }
  }, 1000);
});

socket.on('trigger_focus_game', (data) => {
  console.log('\n==================================================');
  console.log('🎯 SUCCESS: RECEIVED trigger_focus_game EVENT!');
  console.log('Message from server:', data.message);
  console.log('Game Type Suggested:', data.gameType);
  console.log('Sensory Settings:', JSON.stringify(data.sensorySettings));
  console.log('==================================================\n');
  console.log('✅ WebSockets adaptive loop verification complete! Closing socket...');
  socket.close();
  process.exit(0);
});

socket.on('connect_error', (err) => {
  console.error('❌ Connection error. Is the server running on port 5000?');
  console.error(err.message);
  process.exit(1);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from server');
});
