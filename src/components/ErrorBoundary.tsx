import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[1Z React Error Boundary]", error.message, info.componentStack);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <main className="fatal-screen">
          <span className="eyebrow">1Z / เจออะไรสะดุดนิดหน่อย</span>
          <h1>ขอเริ่มหน้านี้ใหม่อีกทีนะ</h1>
          <p>หน้าจอเกิดข้อผิดพลาด แต่ข้อมูลเกมยังไม่ได้ถูกส่งออกไปไหน</p>
          <button type="button" className="button button--primary" onClick={() => window.location.assign("/")}>
            กลับหน้าแรก
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
