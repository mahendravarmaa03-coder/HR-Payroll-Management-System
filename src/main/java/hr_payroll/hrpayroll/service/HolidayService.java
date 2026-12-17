
package hr_payroll.hrpayroll.service;

import hr_payroll.hrpayroll.entity.Holiday;
import hr_payroll.hrpayroll.repository.HolidayRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HolidayService {

    private final HolidayRepository holidayRepository;

    public HolidayService(HolidayRepository holidayRepository) {
        this.holidayRepository = holidayRepository;
    }

    // Add Holiday
    public Holiday addHoliday(Holiday holiday) {
        return holidayRepository.save(holiday);
    }

    // Get All Holidays
    public List<Holiday> getAllHolidays() {
        return holidayRepository.findAll();
    }

    // Get Holiday By ID
    public Holiday getHolidayById(Long id) {
        return holidayRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Holiday not found"));
    }

    // Update Holiday
    public Holiday updateHoliday(Long id, Holiday updatedHoliday) {

        Holiday holiday = getHolidayById(id);

        holiday.setHolidayName(updatedHoliday.getHolidayName());
        holiday.setHolidayDate(updatedHoliday.getHolidayDate());

        return holidayRepository.save(holiday);
    }

    // Delete Holiday
    public void deleteHoliday(Long id) {
        holidayRepository.deleteById(id);
    }
}
