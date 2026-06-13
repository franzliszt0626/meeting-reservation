package com.hfut.meeting;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.hfut.meeting.mapper")
public class MeetingReservationApplication {

    public static void main(String[] args) {
        SpringApplication.run(MeetingReservationApplication.class, args);
    }
}
