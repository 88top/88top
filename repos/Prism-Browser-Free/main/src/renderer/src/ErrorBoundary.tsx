import { Component, type CSSProperties, type ErrorInfo, type ReactNode } from 'react'
import { Button, Typography } from 'antd'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

const styles: Record<string, CSSProperties> = {
  root: { display: 'grid', placeItems: 'center', minHeight: '100%', padding: 40, background: '#f4f7fb' },
  card: {
    width: '100%',
    maxWidth: 560,
    padding: '28px 30px',
    borderRadius: 16,
    background: '#fff',
    boxShadow: '0 18px 50px rgba(24, 32, 51, 0.12)'
  },
  mark: {
    display: 'grid',
    placeItems: 'center',
    width: 40,
    height: 40,
    borderRadius: 12,
    background: '#fff1f0',
    color: '#d9506b',
    fontSize: 22,
    fontWeight: 800
  },
  detail: {
    margin: '0 0 18px',
    padding: '12px 14px',
    borderRadius: 10,
    background: '#f4f7fb',
    color: '#4a5568',
    fontSize: 12,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    maxHeight: 180,
    overflow: 'auto'
  }
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary] 渲染异常', error, info.componentStack)
  }

  private handleReload = (): void => {
    window.location.reload()
  }

  render(): ReactNode {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div role="alert" style={styles.root}>
        <div style={styles.card}>
          <span style={styles.mark}>!</span>
          <Typography.Title level={4} style={{ margin: '10px 0 6px' }}>界面出现异常</Typography.Title>
          <Typography.Paragraph type="secondary" style={{ marginBottom: 12 }}>
            可以重新加载界面恢复使用。如果问题反复出现，请保留下面的错误信息并反馈。
          </Typography.Paragraph>
          <pre style={styles.detail}>{error.message || String(error)}</pre>
          <Button type="primary" onClick={this.handleReload}>重新加载</Button>
        </div>
      </div>
    )
  }
}
