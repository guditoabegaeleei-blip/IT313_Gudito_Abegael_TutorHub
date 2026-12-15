
import React, { Component, type ErrorInfo, type ReactNode } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
  resetKey: number;
};

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    resetKey: 0,
  };

  static getDerivedStateFromError(
    error: Error
  ): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('TutorHub Error:', error);
    console.error('Component Stack:', info.componentStack);
  }

  handleRetry = () => {
    this.setState((previousState) => ({
      hasError: false,
      error: null,
      resetKey: previousState.resetKey + 1,
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>!</Text>
          </View>

          <Text style={styles.title}>
            Something Went Wrong
          </Text>

          <Text style={styles.message}>
            TutorHub encountered an unexpected error.
            Please try again.
          </Text>

          {__DEV__ && this.state.error && (
            <Text style={styles.errorDetails}>
              {this.state.error.message}
            </Text>
          )}

          <Pressable
            style={styles.button}
            onPress={this.handleRetry}
          >
            <Text style={styles.buttonText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <React.Fragment key={this.state.resetKey}>
        {this.props.children}
      </React.Fragment>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111116',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  iconContainer: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#641F35',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  icon: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
  },

  title: {
    color: '#F3F1F3',
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  message: {
    color: '#A5A1AA',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 12,
  },

  errorDetails: {
    color: '#C17A91',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 15,
  },

  button: {
    backgroundColor: '#641F35',
    paddingHorizontal: 30,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
