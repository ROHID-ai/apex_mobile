import IPhone18ProMaxFrame from "@/components/iphone/IPhone18ProMaxFrame";
import MemberSkeletonViewer from "@/components/member/MemberSkeletonViewer";

export default function Loading() {
  return (
    <main className="studio-stage is-light-stage">
      <IPhone18ProMaxFrame finish="burgundy" isDark={false} membersInGymToday={24}>
        <div className="member-app relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="iphone18-scroll">
            <MemberSkeletonViewer page="dashboard" />
          </div>
        </div>
      </IPhone18ProMaxFrame>
    </main>
  );
}
