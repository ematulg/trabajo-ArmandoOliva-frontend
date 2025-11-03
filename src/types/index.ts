export type User = {
  id: string;
  email: string;
  full_name: string;
  status: string;
  roles?: string[];
};

export type Attendance = {
  id: string;
  student_id: string;
  check_in_at: string | null;
  check_out_at: string | null;
  local_date: string;
};
