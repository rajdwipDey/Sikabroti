import { NavigatorScreenParams } from '@react-navigation/native';

export type CoursesSegment = 'Courses' | 'Batches' | 'My Learning';

export type TabParamList = {
  Home: undefined;
  /** `segment` opens the Courses screen on that segment (e.g. from Home's "See all"). */
  Courses: { segment?: CoursesSegment } | undefined;
  Live: undefined;
  Recordings: undefined;
  Documents: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  CourseDetail: { courseId: string };
  BatchDetail: { batchId: string };
  DocumentDetail: { docId: string };
  Checkout: { kind: 'document' | 'course' | 'batch'; id: string };
  Player: { recordingId: string };
  LiveRoom: { classId: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
