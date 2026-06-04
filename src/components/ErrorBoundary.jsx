import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error(' Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed top-0 right-0 h-full w-full max-w-md bg-red-50 shadow-2xl z-50 overflow-y-auto p-6">
          <div className="bg-white p-4 rounded-xl border-2 border-red-300">
            <h2 className="text-xl font-bold text-red-600 mb-2">⚠️ เกิดข้อผิดพลาด</h2>
            <p className="text-sm text-gray-700 mb-3">
              มีปัญหาในการโหลดการตั้งค่า
            </p>
            <div className="bg-red-50 p-3 rounded text-xs text-red-800 font-mono break-all mb-3">
              {this.state.error?.message}
            </div>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
            >
              ลองใหม่
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}