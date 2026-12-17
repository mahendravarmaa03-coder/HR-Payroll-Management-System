
package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.Holiday;
import hr_payroll.hrpayroll.service.HolidayService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/holidays")
public class HolidayController {

    private final HolidayService holidayService;

    public HolidayController(HolidayService holidayService) {
        this.holidayService = holidayService;
    }

    // Add Holiday
    @PostMapping
    public Holiday addHoliday(@RequestBody Holiday holiday) {
        return holidayService.addHoliday(holiday);
    }

    // Get All Holidays
    @GetMapping
    public List<Holiday> getAllHolidays() {
        return holidayService.getAllHolidays();
    }

    // Get Holiday By ID
    @GetMapping("/{id}")
    public Holiday getHolidayById(@PathVariable Long id) {
        return holidayService.getHolidayById(id);
    }

    // Update Holiday
    @PutMapping("/{id}")
    public Holiday updateHoliday(
            @PathVariable Long id,
            @RequestBody Holiday holiday) {
        return holidayService.updateHoliday(id, holiday);
    }

    // Delete Holiday
    @DeleteMapping("/{id}")
    public String deleteHoliday(@PathVariable Long id) {
        holidayService.deleteHoliday(id);
        return "Holiday deleted successfully";
    }
}
