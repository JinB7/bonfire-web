"use client";

import { TextareaWithCounter } from "@/components/textarea-with-counter";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { INTRO_MAX_LENGTH } from "@/features/game-list/constants/game-list.constants";

export interface InfoSectionProps {
  title: string;
  intro: string;
  onTitleChange: (title: string) => void;
  onIntroChange: (intro: string) => void;
}

export function InfoSection({
  title,
  intro,
  onTitleChange,
  onIntroChange,
}: InfoSectionProps) {
  return (
    <section
      aria-labelledby="info-title"
      className="flex flex-col gap-6 border-t pt-12"
    >
      <h2 id="info-title" className="text-heading-lg text-fg">
        제목과 소개
      </h2>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="list-title">제목 (필수)</FieldLabel>
          <Input
            id="list-title"
            aria-describedby="list-title-helper"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="예: 퇴근하고 30분만 할 게임"
          />
          <FieldDescription id="list-title-helper">
            메인 카드와 상세 화면 맨 위에 보여요.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="list-intro">한 줄 소개 (필수)</FieldLabel>
          <TextareaWithCounter
            id="list-intro"
            value={intro}
            onChange={(event) => onIntroChange(event.target.value)}
            limit={INTRO_MAX_LENGTH}
            placeholder="이 목록을 어떤 때 꺼내면 좋은지 적어주세요"
          />
        </Field>
      </FieldGroup>
    </section>
  );
}
