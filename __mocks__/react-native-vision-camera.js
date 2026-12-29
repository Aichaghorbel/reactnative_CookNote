const React = require('react');
const { View } = require('react-native');

const Camera = React.forwardRef((props, ref) => {
  React.useImperativeHandle(ref, () => ({
    takePhoto: async () => ({ path: '/tmp/mock-photo.jpg' }),
  }));
  return React.createElement(View, props);
});

module.exports = {
  Camera,
  useCameraDevice: () => ({ id: 'mock-back-camera', position: 'back' }),
  useCameraPermission: () => ({
    hasPermission: true,
    requestPermission: async () => true,
  }),
  useCodeScanner: config => config,
};
