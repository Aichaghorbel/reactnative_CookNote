const React = require('react');
const { View } = require('react-native');

module.exports = new Proxy(
  {},
  {
    get: () => props => React.createElement(View, props),
  },
);
