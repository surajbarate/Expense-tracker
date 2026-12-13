package com.springproject.expense_and_bussiness_manager.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailSenderService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendOtp(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(toEmail);
        message.setSubject("Your registration verification code");
        message.setText(
                "Your verification code is: " + otp +
                        "\n\nIt expires in 10 minutes. Do not share this code with anyone.\n\n " +
                        "From Expense and Business tracker System SB"
        );

        mailSender.send(message);

        System.out.println("Email send successfully.....");
    }

}
